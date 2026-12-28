"""Unit tests for P1-5: Static/dynamic AIS merge (Types 1/2/3 + 5/24)."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import UTC, datetime

import pytest

from honeynet_traffic.state import (
    DynamicAISUpdate,
    RedisStateStore,
    StaticAISUpdate,
    VesselDimensions,
    VesselStateMerger,
    merge_dynamic_update,
    merge_static_update,
    parse_openwaters_message,
)
from honeynet_traffic.state.store import RedisFieldKey, RedisFieldValue


class _InMemoryRedis:
    """Minimal in-memory Redis hash/pubsub fake for restart persistence tests."""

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


def _ts(hour: int, minute: int = 0, second: int = 0) -> datetime:
    """Create a UTC test timestamp on 2026-12-07."""
    return datetime(2026, 12, 7, hour, minute, second, tzinfo=UTC)


def test_static_fields_survive_dynamic_updates() -> None:
    """Dynamic Type 1/2/3 updates never overwrite or null out static fields."""
    merger = VesselStateMerger()
    merger.apply_dynamic(
        DynamicAISUpdate(
            mmsi=244710742,
            lat=53.433,
            lon=5.774,
            sog=10.0,
            cog=150.0,
            heading=148.0,
            rot=0.0,
            nav_status=0,
            timestamp=_ts(20, 44, 0),
            message_id=1,
        )
    )
    merger.apply_static(
        StaticAISUpdate(
            mmsi=244710742,
            name="OERD",
            imo=9268863,
            callsign="PE7941",
            ship_type=60,
            dimensions=VesselDimensions(
                to_bow=36, to_stern=36, to_port=7, to_starboard=8
            ),
            draught=1.4,
            destination="AMELAND-HOLWERD VV",
            timestamp=_ts(20, 45, 0),
            message_id=5,
        )
    )

    updated = merger.apply_dynamic(
        DynamicAISUpdate(
            mmsi=244710742,
            lat=53.440,
            lon=5.780,
            sog=11.5,
            cog=155.0,
            heading=154.0,
            rot=1.0,
            nav_status=0,
            timestamp=_ts(20, 46, 0),
            message_id=3,
        )
    )

    assert updated.lat == pytest.approx(53.440)
    assert updated.lon == pytest.approx(5.780)
    assert updated.sog == pytest.approx(11.5)
    assert updated.name == "OERD"
    assert updated.imo == 9268863
    assert updated.callsign == "PE7941"
    assert updated.ship_type == 60
    assert updated.dimensions == VesselDimensions(
        to_bow=36, to_stern=36, to_port=7, to_starboard=8
    )
    assert updated.draught == pytest.approx(1.4)
    assert updated.destination == "AMELAND-HOLWERD VV"


def test_type_5_and_24_no_data_fields_do_not_regress_to_none() -> None:
    """Partial or empty Type 5/24 messages never erase already known static fields."""
    merger = VesselStateMerger()
    base = merger.apply_dynamic(
        DynamicAISUpdate(
            mmsi=244710742,
            lat=53.433,
            lon=5.774,
            timestamp=_ts(20, 44, 0),
        )
    )
    assert base.name is None
    assert base.dimensions is None

    # Type 24 Part A: only Name populated
    part_a = merger.apply_static(
        StaticAISUpdate(
            mmsi=244710742,
            name="OERD",
            timestamp=_ts(20, 45, 0),
            message_id=24,
            part_number=0,
        )
    )
    assert part_a is not None
    assert part_a.name == "OERD"
    assert part_a.callsign is None

    # Type 24 Part B: CallSign + Dimensions populated, Name is None
    part_b = merger.apply_static(
        StaticAISUpdate(
            mmsi=244710742,
            callsign="PE7941",
            ship_type=60,
            dimensions=VesselDimensions(
                to_bow=36, to_stern=36, to_port=7, to_starboard=8
            ),
            timestamp=_ts(20, 45, 5),
            message_id=24,
            part_number=1,
        )
    )
    assert part_b is not None
    assert part_b.name == "OERD"
    assert part_b.callsign == "PE7941"
    assert part_b.dimensions is not None

    # Type 5 with all-empty / no-data static fields must keep everything intact
    no_data = merger.apply_static(
        StaticAISUpdate(
            mmsi=244710742,
            timestamp=_ts(20, 46, 0),
            message_id=5,
        )
    )
    assert no_data == part_b


def test_out_of_order_dynamic_and_static_messages_are_deterministic() -> None:
    """Out-of-order messages resolve deterministically regardless of arrival order."""
    dyn_old = DynamicAISUpdate(
        mmsi=244710742, lat=53.400, lon=5.700, sog=8.0, timestamp=_ts(20, 40, 0)
    )
    dyn_new = DynamicAISUpdate(
        mmsi=244710742, lat=53.450, lon=5.750, sog=12.0, timestamp=_ts(20, 42, 0)
    )
    stat_old = StaticAISUpdate(
        mmsi=244710742,
        name="OLD NAME",
        callsign="PE7941",
        timestamp=_ts(20, 41, 0),
        message_id=5,
    )
    stat_new = StaticAISUpdate(
        mmsi=244710742,
        name="OERD",
        destination="AMELAND",
        timestamp=_ts(20, 43, 0),
        message_id=5,
    )

    # Order 1: chronological
    m1 = VesselStateMerger()
    m1.apply_dynamic(dyn_old)
    m1.apply_static(stat_old)
    m1.apply_dynamic(dyn_new)
    s1 = m1.apply_static(stat_new)

    # Order 2: static arrives before dynamic, newer arrives before older
    m2 = VesselStateMerger()
    assert m2.apply_static(stat_new) is None  # buffered until first position
    m2.apply_dynamic(dyn_new)
    m2.apply_dynamic(dyn_old)  # older dynamic ignored
    s2 = m2.apply_static(stat_old)  # backfills callsign, keeps newer name

    assert s1 is not None
    assert s2 is not None
    assert s1.lat == s2.lat == pytest.approx(53.450)
    assert s1.lon == s2.lon == pytest.approx(5.750)
    assert s1.sog == s2.sog == pytest.approx(12.0)
    assert s1.name == s2.name == "OERD"
    assert s1.callsign == s2.callsign == "PE7941"
    assert s1.destination == s2.destination == "AMELAND"
    assert s1.timestamp == s2.timestamp == _ts(20, 42, 0)


def test_parse_openwaters_position_and_static_samples() -> None:
    """OpenWaters PositionReport (Type 1) and ShipStaticData (Type 5) parse cleanly."""
    pos_event: dict[str, object] = {
        "time": "2026-12-07T20:44:42Z",
        "mmsi": 244710742,
        "msg_type": "PositionReport",
        "lat": 53.43307166666667,
        "lon": 5.774425,
        "message": {
            "MessageID": 1,
            "UserID": 244710742,
            "NavigationalStatus": 15,
            "RateOfTurn": -128,  # AIS sentinel: not available
            "Sog": 102.3,  # AIS sentinel: not available
            "Longitude": 5.774425,
            "Latitude": 53.43307166666667,
            "Cog": 360.0,  # AIS sentinel: not available
            "TrueHeading": 511,  # AIS sentinel: not available
        },
    }
    static_event: dict[str, object] = {
        "time": "2026-12-07T21:03:49.492074565Z",
        "mmsi": 244710742,
        "msg_type": "ShipStaticData",
        "message": {
            "MessageID": 5,
            "UserID": 244710742,
            "ImoNumber": 0,  # AIS sentinel: no IMO
            "CallSign": "PE7941  ",
            "Name": "OERD@@@@",
            "Type": 60,
            "Dimension": {"A": 36, "B": 36, "C": 7, "D": 8},
            "MaximumStaticDraught": 1.4,
            "Destination": "AMELAND-HOLWERD VV",
        },
    }

    dyn = parse_openwaters_message(pos_event)
    assert isinstance(dyn, DynamicAISUpdate)
    assert dyn.sog is None
    assert dyn.cog is None
    assert dyn.heading is None
    assert dyn.rot is None
    assert dyn.nav_status == 15

    stat = parse_openwaters_message(static_event)
    assert isinstance(stat, StaticAISUpdate)
    assert stat.imo is None
    assert stat.name == "OERD"
    assert stat.callsign == "PE7941"
    assert stat.dimensions == VesselDimensions(
        to_bow=36, to_stern=36, to_port=7, to_starboard=8
    )


def test_merge_rejects_mismatched_mmsi() -> None:
    """Merging updates for a different MMSI raises ValueError."""
    state = merge_dynamic_update(
        None,
        DynamicAISUpdate(mmsi=244710742, lat=53.43, lon=5.77, timestamp=_ts(20, 44, 0)),
    )
    with pytest.raises(ValueError, match="MMSI mismatch"):
        merge_dynamic_update(
            state,
            DynamicAISUpdate(
                mmsi=244999999, lat=53.44, lon=5.78, timestamp=_ts(20, 45, 0)
            ),
        )
    with pytest.raises(ValueError, match="MMSI mismatch"):
        merge_static_update(
            state,
            StaticAISUpdate(mmsi=244999999, name="OTHER", timestamp=_ts(20, 45, 0)),
        )


def test_missing_heading_speed_and_course_preserve_previous_values() -> None:
    """Reports missing heading, speed, course, rot, or nav_status keep old values."""
    merger = VesselStateMerger()
    initial = merger.apply_dynamic(
        DynamicAISUpdate(
            mmsi=244710742,
            lat=53.433,
            lon=5.774,
            sog=10.5,
            cog=120.0,
            heading=88.0,
            rot=1.5,
            nav_status=0,
            timestamp=_ts(20, 44, 0),
        )
    )
    assert initial.heading == pytest.approx(88.0)

    partial = merger.apply_dynamic(
        DynamicAISUpdate(
            mmsi=244710742,
            lat=53.440,
            lon=5.780,
            sog=None,
            cog=None,
            heading=None,
            rot=None,
            nav_status=None,
            timestamp=_ts(20, 45, 0),
        )
    )
    assert partial.lat == pytest.approx(53.440)
    assert partial.lon == pytest.approx(5.780)
    assert partial.timestamp == _ts(20, 45, 0)
    assert partial.heading == pytest.approx(88.0)
    assert partial.sog == pytest.approx(10.5)
    assert partial.cog == pytest.approx(120.0)
    assert partial.rot == pytest.approx(1.5)
    assert partial.nav_status == 0

    sentinel_event: dict[str, object] = {
        "time": "2026-12-07T20:46:00Z",
        "mmsi": 244710742,
        "msg_type": "PositionReport",
        "lat": 53.445,
        "lon": 5.785,
        "message": {
            "MessageID": 1,
            "UserID": 244710742,
            "RateOfTurn": -128,
            "Sog": 102.3,
            "Longitude": 5.785,
            "Latitude": 53.445,
            "Cog": 360.0,
            "TrueHeading": 511,
        },
    }
    after_sentinels = merger.apply_openwaters_message(sentinel_event)
    assert after_sentinels is not None
    assert after_sentinels.lat == pytest.approx(53.445)
    assert after_sentinels.lon == pytest.approx(5.785)
    assert after_sentinels.timestamp == _ts(20, 46, 0)
    assert after_sentinels.heading == pytest.approx(88.0)
    assert after_sentinels.sog == pytest.approx(10.5)
    assert after_sentinels.cog == pytest.approx(120.0)
    assert after_sentinels.rot == pytest.approx(1.5)
    assert after_sentinels.nav_status == 0


def test_static_field_timestamps_survive_restart_in_redis() -> None:
    """Older static values cannot overwrite newer ones after restarting the merger."""
    fake = _InMemoryRedis()
    store = RedisStateStore(fake)

    merger_before = VesselStateMerger(store=store)
    merger_before.apply_dynamic(
        DynamicAISUpdate(
            mmsi=244710742,
            lat=53.433,
            lon=5.774,
            sog=10.0,
            cog=150.0,
            heading=149.0,
            timestamp=_ts(20, 44, 0),
        )
    )
    merger_before.apply_static(
        StaticAISUpdate(
            mmsi=244710742,
            name="NEW NAME",
            timestamp=_ts(20, 45, 0),
            message_id=5,
        )
    )

    persisted_before = store.read_state(244710742)
    assert persisted_before is not None
    assert persisted_before.name == "NEW NAME"
    assert persisted_before.static_field_timestamps["name"] == _ts(20, 45, 0)

    # Simulate process restart with a fresh merger (empty in-memory caches)
    merger_after = VesselStateMerger(store=store)
    after_older = merger_after.apply_static(
        StaticAISUpdate(
            mmsi=244710742,
            name="OLD NAME",
            callsign="PE7941",
            timestamp=_ts(20, 41, 0),
            message_id=5,
        )
    )
    assert after_older is not None
    assert after_older.name == "NEW NAME"
    assert after_older.callsign == "PE7941"

    persisted_after_older = store.read_state(244710742)
    assert persisted_after_older == after_older
    assert persisted_after_older is not None
    assert persisted_after_older.static_field_timestamps["name"] == _ts(20, 45, 0)
    assert persisted_after_older.static_field_timestamps["callsign"] == _ts(20, 41, 0)

    after_newer = merger_after.apply_static(
        StaticAISUpdate(
            mmsi=244710742,
            name="NEWEST NAME",
            timestamp=_ts(20, 46, 0),
            message_id=5,
        )
    )
    assert after_newer is not None
    assert after_newer.name == "NEWEST NAME"
    assert after_newer.callsign == "PE7941"
    persisted_after_newer = store.read_state(244710742)
    assert persisted_after_newer is not None
    assert persisted_after_newer.name == "NEWEST NAME"
    assert persisted_after_newer.static_field_timestamps["name"] == _ts(20, 46, 0)
