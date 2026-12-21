"""Comprehensive state handling unit tests (P1-8): model, merge, gap, edge cases."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from honeynet_traffic.state import (
    BroadBboxPositionSource,
    DynamicAISUpdate,
    GapMonitor,
    InitialPositionResolver,
    OpenWatersRestPositionSource,
    RedisStateStore,
    StalenessConfig,
    StaticAISUpdate,
    UserInitialPosition,
    UserInputPositionSource,
    VesselDimensions,
    VesselState,
    VesselStateMerger,
    gap_duration_seconds,
    mark_staleness,
    merge_static_update,
    parse_ais_timestamp,
    parse_openwaters_message,
)
from honeynet_traffic.state.store import RedisFieldKey, RedisFieldValue


class _InMemoryRedisClient:
    """In-memory Redis client double for end-to-end state module unit tests."""

    def __init__(self) -> None:
        """Initialize hash, TTL, and pub/sub records."""
        self.hashes: dict[str, dict[str, str]] = {}
        self.ttls: dict[str, int] = {}
        self.published: list[tuple[str, str]] = []

    def hset(
        self,
        name: str,
        key: str | None = None,
        value: str | None = None,
        mapping: Mapping[RedisFieldKey, RedisFieldValue] | None = None,
    ) -> int:
        """Store hash fields in memory."""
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
        """Return stored hash fields."""
        return dict(self.hashes.get(name, {}))

    def delete(self, *names: str) -> int:
        """Delete stored keys."""
        removed = 0
        for name in names:
            if name in self.hashes:
                del self.hashes[name]
                self.ttls.pop(name, None)
                removed += 1
        return removed

    def expire(self, name: str, time: int) -> bool:
        """Record key expiration."""
        if name not in self.hashes:
            return False
        self.ttls[name] = time
        return True

    def publish(self, channel: str, message: str) -> int:
        """Record a pub/sub publication."""
        self.published.append((channel, message))
        return 1


def _utc(hour: int, minute: int = 0, second: int = 0) -> datetime:
    """Build a UTC datetime on 2026-12-07."""
    return datetime(2026, 12, 7, hour, minute, second, tzinfo=timezone.utc)


def test_full_state_lifecycle_with_redis_merge_and_stale_recovery() -> None:
    """Exercise fallback init -> AIS merge -> Redis reload -> stale -> recovery."""
    now = [_utc(20, 0, 0)]
    redis_client = _InMemoryRedisClient()
    store = RedisStateStore(redis_client, publish_updates=True)

    # 1. Seed initial position from user input fallback into Redis
    resolver = InitialPositionResolver(
        [
            UserInputPositionSource(
                [
                    UserInitialPosition(
                        mmsi=244710742,
                        lat=53.400,
                        lon=5.700,
                        sog=0.0,
                        timestamp=_utc(19, 59, 0),
                    )
                ],
                clock=lambda: now[0],
            )
        ],
        store=store,
    )
    seeded = resolver.resolve(244710742)
    assert seeded.position_source == "user"
    assert seeded.stale is False
    assert seeded.name is None

    # 2. A fresh merger hydrates from Redis and applies Type 24 Part A/B + Type 1
    merger = VesselStateMerger(store=store)
    part_a_event: dict[str, object] = {
        "time": "2026-12-07T20:00:10Z",
        "mmsi": 244710742,
        "message": {
            "MessageID": 24,
            "UserID": 244710742,
            "PartNumber": 0,
            "ReportA": {"Name": "OERD"},
        },
    }
    part_b_event: dict[str, object] = {
        "time": "2026-12-07T20:00:12Z",
        "mmsi": 244710742,
        "message": {
            "MessageID": 24,
            "UserID": 244710742,
            "PartNumber": 1,
            "ReportB": {
                "CallSign": "PE7941",
                "ShipType": 60,
                "Dimension": {"A": 36, "B": 36, "C": 7, "D": 8},
            },
        },
    }
    pos_event: dict[str, object] = {
        "time": "2026-12-07T20:00:20Z",
        "mmsi": 244710742,
        "lat": 53.433,
        "lon": 5.774,
        "message": {
            "MessageID": 2,
            "UserID": 244710742,
            "Sog": 11.2,
            "Cog": 150.4,
            "TrueHeading": 149,
            "RateOfTurn": 2.0,
            "NavigationalStatus": 0,
        },
    }

    now[0] = _utc(20, 0, 10)
    assert merger.apply_openwaters_message(part_a_event, received_at=now[0]) is not None
    now[0] = _utc(20, 0, 12)
    assert merger.apply_openwaters_message(part_b_event, received_at=now[0]) is not None
    now[0] = _utc(20, 0, 20)
    live = merger.apply_openwaters_message(pos_event, received_at=now[0])
    assert live is not None
    assert live.position_source == "ais"
    assert live.name == "OERD"
    assert live.callsign == "PE7941"
    assert live.ship_type == 60
    assert live.dimensions is not None
    assert live.dimensions.length == 72

    # 3. Gap exceeds 30s threshold -> GapMonitor marks state stale in Redis
    monitor = GapMonitor(
        store, StalenessConfig(threshold_seconds=30.0), clock=lambda: now[0]
    )
    now[0] = _utc(20, 1, 0)
    stale_state = monitor.check_and_update(244710742)
    assert stale_state is not None
    assert stale_state.stale is True
    assert stale_state.name == "OERD"

    # 4. New live AIS dynamic update arrives -> clears stale flag, keeps static data
    resumed_merger = VesselStateMerger(store=store)
    now[0] = _utc(20, 1, 5)
    recovered = resumed_merger.apply_dynamic(
        DynamicAISUpdate(
            mmsi=244710742,
            lat=53.445,
            lon=5.790,
            sog=12.0,
            cog=151.0,
            heading=150.0,
            timestamp=_utc(20, 1, 5),
            message_id=1,
        ),
        received_at=now[0],
    )
    assert recovered.stale is False
    assert recovered.name == "OERD"
    assert recovered.callsign == "PE7941"
    assert store.read_state(244710742) == recovered


def test_missing_static_and_model_validation_edge_cases() -> None:
    """Cover dynamic-only vessels, empty dimensions, invalid Redis data, and TTL."""
    assert VesselDimensions.from_ais_dimension(None) is None
    assert VesselDimensions.from_ais_dimension({"A": 0, "B": 0, "C": 0, "D": 0}) is None

    # Dynamic-only vessel with missing static metadata
    dyn_only = VesselState(
        mmsi=244710742,
        lat=53.433,
        lon=5.774,
        timestamp=_utc(20, 0, 0),
    )
    assert dyn_only.name is None
    assert dyn_only.imo is None
    assert dyn_only.dimensions is None
    assert dyn_only.last_updated_at is None
    assert gap_duration_seconds(dyn_only, now=_utc(20, 0, 25)) == pytest.approx(25.0)
    # Clock skew (now earlier than timestamp) clamps to 0.0
    assert gap_duration_seconds(dyn_only, now=_utc(19, 59, 50)) == pytest.approx(0.0)

    # Stale flag transitions both False -> True and True -> False cleanly
    stale = mark_staleness(dyn_only, now=_utc(20, 2, 0), threshold_seconds=60.0)
    assert stale.stale is True
    assert mark_staleness(stale, now=_utc(20, 2, 10), threshold_seconds=60.0) is stale
    fresh_again = mark_staleness(stale, now=_utc(20, 0, 10), threshold_seconds=60.0)
    assert fresh_again.stale is False

    # Redis deserialization edge cases
    with pytest.raises(ValueError, match="empty mapping"):
        VesselState.from_redis_mapping({})

    bad_mapping = dyn_only.to_redis_mapping()
    bad_mapping["stale"] = "maybe"
    with pytest.raises(ValueError, match="invalid boolean"):
        VesselState.from_redis_mapping(bad_mapping)

    with pytest.raises(ValueError, match="positive integer"):
        RedisStateStore(_InMemoryRedisClient(), ttl_seconds=0)

    with pytest.raises(ValidationError):
        VesselState(
            mmsi=244710742,
            lat=53.43,
            lon=5.77,
            timestamp=_utc(20, 0, 0),
            last_updated_at=datetime(2026, 12, 7, 20, 0, 0),  # naive
        )


def test_openwaters_parser_malformed_and_unsupported_edge_cases() -> None:
    """Malformed, out-of-range, or unsupported AIS events return None cleanly."""
    assert parse_ais_timestamp(_utc(20, 0, 0)) == _utc(20, 0, 0)
    assert parse_ais_timestamp("2026-12-07T20:00:00.123456789+00:00") == datetime(
        2026, 12, 7, 20, 0, 0, 123456, tzinfo=timezone.utc
    )

    # Missing message body, invalid MMSI, missing time, unsupported MessageID
    assert parse_openwaters_message({"mmsi": 244710742}) is None
    assert (
        parse_openwaters_message(
            {"mmsi": 123, "time": "2026-12-07T20:00:00Z", "message": {"MessageID": 1}}
        )
        is None
    )
    assert (
        parse_openwaters_message({"mmsi": 244710742, "message": {"MessageID": 1}})
        is None
    )
    assert (
        parse_openwaters_message(
            {
                "mmsi": 244710742,
                "time": "2026-12-07T20:00:00Z",
                "message": {"MessageID": 18},
            }
        )
        is None
    )

    # AIS sentinel lat=91 / lon=181 rejected
    assert (
        parse_openwaters_message(
            {
                "mmsi": 244710742,
                "time": "2026-12-07T20:00:00Z",
                "message": {"MessageID": 1, "Latitude": 91.0, "Longitude": 5.0},
            }
        )
        is None
    )
    assert (
        parse_openwaters_message(
            {
                "mmsi": 244710742,
                "time": "2026-12-07T20:00:00Z",
                "message": {"MessageID": 1, "Latitude": 53.0, "Longitude": 181.0},
            }
        )
        is None
    )

    # Out-of-range NavStatus & zero ShipType/Draught normalize to None
    dyn = parse_openwaters_message(
        {
            "mmsi": 244710742,
            "time": "2026-12-07T20:00:00Z",
            "lat": 53.4,
            "lon": 5.7,
            "message": {
                "MessageID": 1,
                "NavigationalStatus": 99,
                "Sog": True,  # booleans ignored as non-numeric
            },
        }
    )
    assert isinstance(dyn, DynamicAISUpdate)
    assert dyn.nav_status is None
    assert dyn.sog is None

    stat = parse_openwaters_message(
        {
            "mmsi": 244710742,
            "time": "2026-12-07T20:00:00Z",
            "message": {
                "MessageID": 5,
                "ShipType": 0,
                "MaximumStaticDraught": 0.0,
                "Dimension": "invalid",
            },
        }
    )
    assert isinstance(stat, StaticAISUpdate)
    assert stat.ship_type is None
    assert stat.draught is None
    assert stat.dimensions is None

    # Unsupported message ignored by merger; received_at updates last_updated_at
    merger = VesselStateMerger()
    assert merger.apply_openwaters_message({"mmsi": 244710742}) is None
    state = VesselState(mmsi=244710742, lat=53.4, lon=5.7, timestamp=_utc(20, 0, 0))
    merged = merge_static_update(
        state,
        StaticAISUpdate(mmsi=244710742, name="OERD", timestamp=_utc(20, 0, 5)),
        received_at=_utc(20, 0, 6),
    )
    assert merged.last_updated_at == _utc(20, 0, 6)


def test_initial_position_sources_edge_cases() -> None:
    """Cover OpenWaters event REST format, 404/bad payloads, and bbox filtering."""
    t0 = _utc(20, 10, 0)

    with pytest.raises(ValueError, match="timeout_seconds"):
        OpenWatersRestPositionSource(timeout_seconds=0.0)
    with pytest.raises(ValueError, match="at least one"):
        InitialPositionResolver([])

    # OpenWaters REST returning an OpenWaters event payload
    event_rest = OpenWatersRestPositionSource(
        fetcher=lambda _u, _h, _t: {
            "time": "2026-12-07T20:09:55Z",
            "mmsi": 244710742,
            "message": {
                "MessageID": 1,
                "UserID": 244710742,
                "Latitude": 53.43,
                "Longitude": 5.77,
                "Sog": 5.0,
            },
        },
        clock=lambda: t0,
    )
    resolved_event = event_rest.resolve(244710742)
    assert resolved_event is not None
    assert resolved_event.position_source == "rest"
    assert resolved_event.sog == pytest.approx(5.0)

    # OpenWaters REST returning None (404) or missing coordinates
    none_rest = OpenWatersRestPositionSource(fetcher=lambda _u, _h, _t: None)
    assert none_rest.resolve(244710742) is None
    bad_rest = OpenWatersRestPositionSource(
        fetcher=lambda _u, _h, _t: {"mmsi": 244710742}
    )
    assert bad_rest.resolve(244710742) is None

    # Broad bbox ignores other ships and matches via nested message.UserID
    bbox = BroadBboxPositionSource(
        bbox_provider=lambda _mmsi: [
            {
                "time": "2026-12-07T20:09:50Z",
                "mmsi": 999999999,
                "message": {"MessageID": 1, "Latitude": 10.0, "Longitude": 10.0},
            },
            {
                "time": "2026-12-07T20:09:58Z",
                "message": {
                    "MessageID": 1,
                    "UserID": 244710742,
                    "Latitude": 53.50,
                    "Longitude": 5.80,
                },
            },
        ],
        clock=lambda: t0,
    )
    from_bbox = bbox.resolve(244710742)
    assert from_bbox is not None
    assert from_bbox.position_source == "bbox"
    assert from_bbox.lat == pytest.approx(53.50)
    assert bbox.resolve(111111111) is None

    # UserInitialPosition rejects naive timestamp
    with pytest.raises(ValidationError):
        UserInitialPosition(
            mmsi=244710742,
            lat=53.0,
            lon=5.0,
            timestamp=datetime(2026, 12, 7, 20, 0, 0),
        )

    # Timezone normalization on UserInitialPosition
    cet = timezone(timedelta(hours=1))
    user_pos = UserInitialPosition(
        mmsi=244710742,
        lat=53.0,
        lon=5.0,
        timestamp=datetime(2026, 12, 7, 21, 0, 0, tzinfo=cet),
    )
    assert user_pos.timestamp == _utc(20, 0, 0)
