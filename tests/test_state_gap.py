"""Unit tests for P1-6: Gap handling, staleness marking, and initial position."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import UTC, datetime, timedelta

import pytest

from honeynet_traffic.state import (
    BroadBboxPositionSource,
    GapMonitor,
    InitialPositionNotFoundError,
    InitialPositionResolver,
    OpenWatersRestPositionSource,
    RedisStateStore,
    StalenessConfig,
    UserInitialPosition,
    UserInputPositionSource,
    VesselState,
    gap_duration_seconds,
    is_state_stale,
    mark_staleness,
)
from honeynet_traffic.state.store import RedisFieldKey, RedisFieldValue


class _FakeRedis:
    """Minimal in-memory Redis hash/pubsub stub for offline gap tests."""

    def __init__(self) -> None:
        """Initialize empty hash storage."""
        self.hashes: dict[str, dict[str, str]] = {}

    def hset(
        self,
        name: str,
        key: str | None = None,
        value: str | None = None,
        mapping: Mapping[RedisFieldKey, RedisFieldValue] | None = None,
    ) -> int:
        """Store fields in an in-memory hash."""
        bucket = self.hashes.setdefault(name, {})
        if key is not None and value is not None:
            bucket[key] = value
        if mapping is not None:
            for field, field_value in mapping.items():
                field_str = (
                    field.decode("utf-8") if isinstance(field, bytes) else str(field)
                )
                val_str = (
                    field_value.decode("utf-8")
                    if isinstance(field_value, bytes)
                    else str(field_value)
                )
                bucket[field_str] = val_str
        return len(bucket)

    def hgetall(self, name: str) -> dict[str, str]:
        """Return all fields stored under ``name``."""
        return dict(self.hashes.get(name, {}))

    def delete(self, *names: str) -> int:
        """Remove keys from storage."""
        return sum(1 for name in names if self.hashes.pop(name, None) is not None)

    def expire(self, name: str, time: int) -> bool:
        """Accept TTL configuration."""
        return name in self.hashes

    def publish(self, channel: str, message: str) -> int:
        """Accept pub/sub publishes."""
        return 1


def _base_state(ts: datetime) -> VesselState:
    """Create a fresh VesselState at ``ts``."""
    return VesselState(
        mmsi=244710742,
        lat=53.433,
        lon=5.774,
        sog=10.0,
        cog=150.0,
        heading=149.0,
        timestamp=ts,
        last_updated_at=ts,
        name="OERD",
    )


def test_staleness_threshold_is_configurable() -> None:
    """Staleness threshold can be configured directly or from environment variables."""
    t0 = datetime(2026, 12, 7, 20, 0, 0, tzinfo=UTC)
    state = _base_state(t0)

    cfg = StalenessConfig.from_env({"VESSEL_STALE_SECONDS": "30"})
    assert cfg.threshold_seconds == pytest.approx(30.0)
    assert StalenessConfig.from_env({}).threshold_seconds == pytest.approx(60.0)

    # Fresh before threshold
    assert not is_state_stale(
        state, now=t0 + timedelta(seconds=29.9), threshold_seconds=cfg.threshold_seconds
    )
    assert gap_duration_seconds(state, now=t0 + timedelta(seconds=15)) == pytest.approx(
        15.0
    )

    # Stale at and past threshold
    assert is_state_stale(
        state, now=t0 + timedelta(seconds=30.0), threshold_seconds=cfg.threshold_seconds
    )
    marked = mark_staleness(
        state, now=t0 + timedelta(seconds=45.0), threshold_seconds=cfg.threshold_seconds
    )
    assert marked.stale is True
    assert state.stale is False  # pure function does not mutate input

    # Invalid threshold rejected
    with pytest.raises(ValueError, match="greater than zero"):
        is_state_stale(state, now=t0, threshold_seconds=0.0)


def test_gap_monitor_marks_and_clears_staleness_in_redis() -> None:
    """GapMonitor flips the Redis ``stale`` flag once the gap exceeds threshold."""
    t0 = datetime(2026, 12, 7, 20, 0, 0, tzinfo=UTC)
    current_time = [t0]

    fake = _FakeRedis()
    store = RedisStateStore(fake)
    store.write_state(_base_state(t0))

    monitor = GapMonitor(
        store,
        StalenessConfig(threshold_seconds=45.0),
        clock=lambda: current_time[0],
    )
    assert monitor.threshold_seconds == pytest.approx(45.0)
    assert monitor.check_and_update(111111111) is None

    # After 20s: still fresh
    current_time[0] = t0 + timedelta(seconds=20)
    fresh = monitor.check_and_update(244710742)
    assert fresh is not None
    assert fresh.stale is False

    # After 50s: marked stale and persisted to Redis
    current_time[0] = t0 + timedelta(seconds=50)
    stale = monitor.check_and_update(244710742)
    assert stale is not None
    assert stale.stale is True
    persisted = store.read_state(244710742)
    assert persisted is not None
    assert persisted.stale is True
    assert persisted.name == "OERD"


def test_initial_position_resolved_from_openwaters_rest() -> None:
    """OpenWatersRestPositionSource resolves state from a mocked REST response."""
    t0 = datetime(2026, 12, 7, 20, 44, 42, tzinfo=UTC)
    seen_headers: dict[str, str] = {}

    def fake_fetcher(
        url: str, headers: Mapping[str, str], timeout: float
    ) -> Mapping[str, object]:
        assert url.endswith("/244710742")
        assert timeout == pytest.approx(3.0)
        seen_headers.update(headers)
        return {
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [5.774, 53.433],
            },
            "properties": {
                "mmsi": 244710742,
                "sog": 9.5,
                "cog": 120.0,
                "heading": 118.0,
                "name": "OERD",
                "timestamp": "2026-12-07T20:44:42Z",
            },
        }

    header_val = "example-bearer-value"
    source = OpenWatersRestPositionSource(
        api_token=header_val,
        timeout_seconds=3.0,
        fetcher=fake_fetcher,
        clock=lambda: t0,
    )
    resolved = source.resolve(244710742)
    assert resolved is not None
    assert resolved.position_source == "rest"
    assert resolved.lat == pytest.approx(53.433)
    assert resolved.lon == pytest.approx(5.774)
    assert resolved.sog == pytest.approx(9.5)
    assert resolved.cog == pytest.approx(120.0)
    assert resolved.heading == pytest.approx(118.0)
    assert resolved.name == "OERD"
    assert seen_headers["Authorization"] == f"Bearer {header_val}"


def test_initial_position_fallback_chain_bbox_and_user_input() -> None:
    """Resolver falls back cleanly from failing REST to broad bbox or user input."""
    t0 = datetime(2026, 12, 7, 20, 45, 0, tzinfo=UTC)

    def failing_rest(
        url: str, headers: Mapping[str, str], timeout: float
    ) -> Mapping[str, object] | None:
        raise OSError("REST endpoint unreachable")

    rest_source = OpenWatersRestPositionSource(fetcher=failing_rest, clock=lambda: t0)
    bbox_source = BroadBboxPositionSource(
        bbox_provider=lambda _mmsi: [
            {
                "time": "2026-12-07T20:44:42Z",
                "mmsi": 244710742,
                "message": {
                    "MessageID": 1,
                    "UserID": 244710742,
                    "Latitude": 53.433,
                    "Longitude": 5.774,
                    "Sog": 8.2,
                    "Cog": 150.0,
                    "TrueHeading": 149,
                },
            }
        ],
        clock=lambda: t0,
    )
    user_source = UserInputPositionSource(
        [UserInitialPosition(mmsi=244999999, lat=52.1, lon=4.3, name="MANUAL SHIP")],
        clock=lambda: t0,
    )

    fake = _FakeRedis()
    store = RedisStateStore(fake)
    resolver = InitialPositionResolver(
        [rest_source, bbox_source, user_source], store=store
    )

    # REST fails -> broad bbox resolves MMSI 244710742 and persists to Redis
    from_bbox = resolver.resolve(244710742)
    assert from_bbox.position_source == "bbox"
    assert from_bbox.lat == pytest.approx(53.433)
    assert store.read_state(244710742) == from_bbox

    # REST fails & bbox has no match -> user input resolves MMSI 244999999
    from_user = resolver.resolve(244999999)
    assert from_user.position_source == "user"
    assert from_user.name == "MANUAL SHIP"
    assert from_user.lat == pytest.approx(52.1)

    # No source knows MMSI 244000000 -> raises InitialPositionNotFoundError
    with pytest.raises(InitialPositionNotFoundError, match="244000000"):
        resolver.resolve(244000000)


def test_resolver_falls_back_on_type_error() -> None:
    """Resolver catches TypeError from a source and tries subsequent sources."""
    t0 = datetime(2026, 12, 7, 20, 45, 0, tzinfo=UTC)

    def bad_type_rest(
        url: str, headers: Mapping[str, str], timeout: float
    ) -> Mapping[str, object] | None:
        raise TypeError("expected JSON object from OpenWaters REST endpoint")

    rest_source = OpenWatersRestPositionSource(fetcher=bad_type_rest, clock=lambda: t0)
    user_source = UserInputPositionSource(
        [UserInitialPosition(mmsi=244710742, lat=52.1, lon=4.3, name="FALLBACK SHIP")],
        clock=lambda: t0,
    )
    resolver = InitialPositionResolver([rest_source, user_source])

    resolved = resolver.resolve(244710742)
    assert resolved.position_source == "user"
    assert resolved.name == "FALLBACK SHIP"
