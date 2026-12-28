"""Unit tests for P1-4: VesselState Pydantic schema and Redis state store."""

from __future__ import annotations

import os
from collections.abc import Iterator, Mapping
from datetime import UTC, datetime, timedelta, timezone
from uuid import uuid4

import pytest
import redis
from pydantic import ValidationError

from honeynet_traffic.state import (
    AIS_RAW_CHANNEL,
    STATE_UPDATED_CHANNEL,
    RedisStateStore,
    VesselDimensions,
    VesselState,
    state_key,
)
from honeynet_traffic.state.store import RedisFieldKey, RedisFieldValue


class InMemoryRedis:
    """Minimal in-memory Redis fake implementing hash and pub/sub operations."""

    def __init__(self, *, return_bytes: bool = False) -> None:
        """Initialize empty hash, TTL, and pub/sub storage."""
        self.hashes: dict[str, dict[str, str]] = {}
        self.ttls: dict[str, int] = {}
        self.published: list[tuple[str, str]] = []
        self._return_bytes = return_bytes

    def hset(
        self,
        name: str,
        key: str | None = None,
        value: str | None = None,
        mapping: Mapping[RedisFieldKey, RedisFieldValue] | None = None,
    ) -> int:
        """Store fields in an in-memory hash."""
        bucket = self.hashes.setdefault(name, {})
        added = 0
        if key is not None and value is not None:
            if key not in bucket:
                added += 1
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
                if field_str not in bucket:
                    added += 1
                bucket[field_str] = val_str
        return added

    def hgetall(self, name: str) -> dict[str, str] | dict[bytes, bytes]:
        """Return all fields stored under ``name``."""
        bucket = self.hashes.get(name, {})
        if self._return_bytes:
            return {k.encode("utf-8"): v.encode("utf-8") for k, v in bucket.items()}
        return dict(bucket)

    def delete(self, *names: str) -> int:
        """Remove keys from storage and return the count removed."""
        removed = 0
        for name in names:
            if name in self.hashes:
                del self.hashes[name]
                self.ttls.pop(name, None)
                removed += 1
        return removed

    def expire(self, name: str, time: int) -> bool:
        """Record a TTL in seconds for ``name``."""
        if name not in self.hashes:
            return False
        self.ttls[name] = time
        return True

    def publish(self, channel: str, message: str) -> int:
        """Record a published pub/sub message."""
        self.published.append((channel, message))
        return 1


def _sample_state() -> VesselState:
    """Build a fully populated VesselState matching a recorded OpenWaters vessel."""
    return VesselState(
        mmsi=244710742,
        lat=53.43307166666667,
        lon=5.774425,
        sog=12.4,
        cog=150.4,
        heading=149.0,
        rot=0.0,
        nav_status=0,
        timestamp=datetime(2026, 12, 7, 20, 44, 42, tzinfo=UTC),
        name="OERD",
        imo=9268863,
        callsign="PE7941",
        ship_type=60,
        dimensions=VesselDimensions(to_bow=36, to_stern=36, to_port=7, to_starboard=8),
        draught=1.4,
        destination="AMELAND-HOLWERD VV",
        stale=False,
        last_updated_at=datetime(2026, 12, 7, 20, 44, 43, tzinfo=UTC),
        position_source="ais",
    )


def test_vessel_state_json_round_trip() -> None:
    """VesselState serializes to JSON and validates back identically."""
    original = _sample_state()
    raw_json = original.model_dump_json()
    restored = VesselState.model_validate_json(raw_json)
    assert restored == original
    assert restored.dimensions is not None
    assert restored.dimensions.length == 72
    assert restored.dimensions.beam == 15


def test_vessel_state_redis_mapping_round_trip_full_and_minimal() -> None:
    """Both full and dynamic-only VesselState round-trip via Redis hash mapping."""
    full = _sample_state()
    mapping = full.to_redis_mapping()
    assert mapping["mmsi"] == "244710742"
    assert mapping["name"] == "OERD"
    assert mapping["stale"] == "false"
    assert VesselState.from_redis_mapping(mapping) == full

    minimal = VesselState(
        mmsi=244710742,
        lat=53.43,
        lon=5.77,
        timestamp=datetime(2026, 12, 7, 20, 44, 42, tzinfo=UTC),
    )
    minimal_mapping = minimal.to_redis_mapping()
    assert minimal_mapping["name"] == ""
    assert minimal_mapping["dimensions"] == ""
    assert VesselState.from_redis_mapping(minimal_mapping) == minimal


def test_vessel_state_boundary_validation() -> None:
    """Invalid boundary values fail validation at the model boundary."""
    ts = datetime(2026, 12, 7, 20, 44, 42, tzinfo=UTC)

    with pytest.raises(ValidationError):
        VesselState(mmsi=12345, lat=53.0, lon=5.0, timestamp=ts)
    with pytest.raises(ValidationError):
        VesselState(mmsi=244710742, lat=95.0, lon=5.0, timestamp=ts)
    with pytest.raises(ValidationError):
        VesselState(mmsi=244710742, lat=53.0, lon=181.0, timestamp=ts)
    with pytest.raises(ValidationError):
        VesselState(mmsi=244710742, lat=float("nan"), lon=5.0, timestamp=ts)
    with pytest.raises(ValidationError):
        VesselState(mmsi=244710742, lat=53.0, lon=5.0, cog=360.0, timestamp=ts)
    with pytest.raises(ValidationError):
        VesselState(mmsi=244710742, lat=53.0, lon=5.0, heading=511.0, timestamp=ts)
    with pytest.raises(ValidationError):
        VesselState(
            mmsi=244710742,
            lat=53.0,
            lon=5.0,
            timestamp=datetime(2026, 12, 7, 20, 44, 42),  # naive
        )


def test_vessel_state_normalizes_utc_and_text_padding() -> None:
    """Non-UTC aware timestamps normalize to UTC and AIS '@' padding is stripped."""
    cet = timezone(timedelta(hours=1))
    state = VesselState(
        mmsi=244710742,
        lat=53.43,
        lon=5.77,
        timestamp=datetime(2026, 12, 7, 21, 44, 42, tzinfo=cet),
        name="  OERD@@@@ ",
        callsign="   ",
        destination="@@@",
    )
    assert state.timestamp == datetime(2026, 12, 7, 20, 44, 42, tzinfo=UTC)
    assert state.name == "OERD"
    assert state.callsign is None
    assert state.destination is None


def test_redis_state_store_write_read_delete_and_publish() -> None:
    """RedisStateStore writes state:<mmsi>, reads it back, and publishes events."""
    fake = InMemoryRedis()
    store = RedisStateStore(fake, ttl_seconds=300, publish_updates=True)
    state = _sample_state()

    key = store.write_state(state)
    assert key == "state:244710742"
    assert fake.ttls[key] == 300
    assert len(fake.published) == 1
    assert fake.published[0][0] == STATE_UPDATED_CHANNEL

    loaded = store.read_state(244710742)
    assert loaded == state
    assert store.read_state(111111111) is None

    delivered = store.publish_raw_ais('{"mmsi": 244710742}')
    assert delivered == 1
    assert fake.published[-1] == (AIS_RAW_CHANNEL, '{"mmsi": 244710742}')

    assert store.delete_state(244710742) is True
    assert store.delete_state(244710742) is False
    assert store.read_state(244710742) is None


def test_redis_state_store_decodes_bytes_responses() -> None:
    """RedisStateStore handles raw bytes returned by default Redis clients."""
    fake = InMemoryRedis(return_bytes=True)
    store = RedisStateStore(fake)
    state = _sample_state()

    store.write_state(state)
    assert store.read_state(state.mmsi) == state


def test_state_key_rejects_invalid_mmsi() -> None:
    """state_key enforces valid 9-digit MMSI values."""
    assert state_key(244710742) == "state:244710742"
    with pytest.raises(ValueError, match="9-digit"):
        state_key(42)


@pytest.fixture
def redis_client() -> Iterator[redis.Redis]:
    """Connect to a real Redis instance dedicated to integration tests."""
    url = os.environ.get("TRAFFIC_TEST_REDIS_URL")
    if not url:
        pytest.skip("set TRAFFIC_TEST_REDIS_URL to an isolated Redis test instance")
    with redis.Redis.from_url(url, decode_responses=True, socket_timeout=5) as client:
        client.ping()
        yield client


def test_redis_state_store_round_trip_on_real_redis(
    redis_client: redis.Redis,
) -> None:
    """Write, verify, and clean up state:<mmsi> against a real Redis instance."""
    mmsi = 100_000_000 + uuid4().int % 900_000_000
    state = _sample_state().model_copy(update={"mmsi": mmsi})
    key = state_key(mmsi)
    store = RedisStateStore(redis_client, ttl_seconds=60)

    try:
        assert store.write_state(state) == key
        raw_hash = redis_client.hgetall(key)
        assert isinstance(raw_hash, Mapping)
        assert raw_hash["mmsi"] == str(mmsi)
        assert raw_hash["name"] == "OERD"

        ttl = redis_client.ttl(key)
        assert isinstance(ttl, int) and ttl > 0

        assert store.read_state(mmsi) == state
    finally:
        removed = store.delete_state(mmsi)

    assert removed is True
    assert store.read_state(mmsi) is None


def test_static_field_timestamps_round_trip_and_validation() -> None:
    """static_field_timestamps round-trip via JSON/Redis and enforce invariants."""
    cet = timezone(timedelta(hours=1))
    ts_utc = datetime(2026, 12, 7, 20, 45, 0, tzinfo=UTC)
    ts_cet = datetime(2026, 12, 7, 21, 45, 0, tzinfo=cet)

    state = _sample_state().model_copy(update={"static_field_timestamps": {}})
    state = VesselState.model_validate(
        {
            **state.model_dump(),
            "static_field_timestamps": {"name": ts_cet, "callsign": ts_utc},
        }
    )
    assert state.static_field_timestamps == {"name": ts_utc, "callsign": ts_utc}

    # JSON round-trip
    assert VesselState.model_validate_json(state.model_dump_json()) == state

    # Redis mapping & store round-trip
    mapping = state.to_redis_mapping()
    assert mapping["static_field_timestamps"] != ""
    assert VesselState.from_redis_mapping(mapping) == state

    fake = InMemoryRedis()
    store = RedisStateStore(fake)
    store.write_state(state)
    assert store.read_state(state.mmsi) == state

    # Legacy hash missing static_field_timestamps defaults to {}
    legacy_mapping = dict(mapping)
    del legacy_mapping["static_field_timestamps"]
    assert VesselState.from_redis_mapping(legacy_mapping).static_field_timestamps == {}

    # Reject unknown static field key
    with pytest.raises(ValidationError, match="unknown static field timestamp key"):
        VesselState(
            mmsi=244710742,
            lat=53.43,
            lon=5.77,
            timestamp=ts_utc,
            static_field_timestamps={"lat": ts_utc},
        )

    # Reject naive timestamp
    with pytest.raises(ValidationError, match="timezone-aware"):
        VesselState(
            mmsi=244710742,
            lat=53.43,
            lon=5.77,
            timestamp=ts_utc,
            static_field_timestamps={"name": datetime(2026, 12, 7, 20, 45, 0)},
        )

    # Reject malformed non-object JSON in Redis mapping
    bad_mapping = dict(mapping)
    bad_mapping["static_field_timestamps"] = '["not-an-object"]'
    with pytest.raises(TypeError, match="JSON object"):
        VesselState.from_redis_mapping(bad_mapping)
