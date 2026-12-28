"""Static and dynamic AIS message parsing and deterministic state merging."""

from __future__ import annotations

import re
from collections.abc import Mapping
from datetime import datetime
from typing import Literal, cast

from pydantic import BaseModel, ConfigDict, Field, field_validator

from honeynet_traffic.state.models import (
    VesselDimensions,
    VesselState,
    _clean_optional_text,
    _ensure_utc,
)
from honeynet_traffic.state.store import RedisStateStore

_STATIC_FIELDS: tuple[str, ...] = (
    "name",
    "imo",
    "callsign",
    "ship_type",
    "dimensions",
    "draught",
    "destination",
)

_FRACTIONAL_SECONDS_RE = re.compile(
    r"^(?P<prefix>\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2})"
    r"\.(?P<frac>\d+)(?P<tz>Z|[+-]\d{2}:\d{2})$"
)


def parse_ais_timestamp(raw: str | datetime) -> datetime:
    """Parse an ISO-8601 AIS timestamp (including nanoseconds and 'Z') to UTC."""
    if isinstance(raw, datetime):
        return _ensure_utc(raw)
    text = raw.strip()
    match = _FRACTIONAL_SECONDS_RE.match(text)
    if match is not None:
        frac = match.group("frac")[:6].ljust(6, "0")
        tz_part = "+00:00" if match.group("tz") == "Z" else match.group("tz")
        text = f"{match.group('prefix')}.{frac}{tz_part}"
    elif text.endswith("Z"):
        text = f"{text[:-1]}+00:00"
    return _ensure_utc(datetime.fromisoformat(text))


class DynamicAISUpdate(BaseModel):
    """Normalized dynamic AIS position report (ITU-R M.1371 Types 1, 2, 3)."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    mmsi: int = Field(ge=100_000_000, le=999_999_999)
    lat: float = Field(ge=-90.0, le=90.0)
    lon: float = Field(ge=-180.0, le=180.0)
    sog: float | None = Field(default=None, ge=0.0, le=102.2)
    cog: float | None = Field(default=None, ge=0.0, lt=360.0)
    heading: float | None = Field(default=None, ge=0.0, lt=360.0)
    rot: float | None = Field(default=None, ge=-127.0, le=127.0)
    nav_status: int | None = Field(default=None, ge=0, le=15)
    timestamp: datetime
    message_id: Literal[1, 2, 3] = 1

    @field_validator("timestamp")
    @classmethod
    def _validate_timestamp(cls, value: datetime) -> datetime:
        """Normalize dynamic fix timestamp to UTC."""
        return _ensure_utc(value)


class StaticAISUpdate(BaseModel):
    """Normalized static AIS metadata report (ITU-R M.1371 Types 5 and 24)."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    mmsi: int = Field(ge=100_000_000, le=999_999_999)
    name: str | None = None
    imo: int | None = Field(default=None, ge=1_000_000, le=9_999_999)
    callsign: str | None = None
    ship_type: int | None = Field(default=None, ge=0, le=255)
    dimensions: VesselDimensions | None = None
    draught: float | None = Field(default=None, ge=0.0, le=50.0)
    destination: str | None = None
    timestamp: datetime
    message_id: Literal[5, 24] = 5
    part_number: Literal[0, 1] | None = None

    @field_validator("timestamp")
    @classmethod
    def _validate_timestamp(cls, value: datetime) -> datetime:
        """Normalize static report timestamp to UTC."""
        return _ensure_utc(value)

    @field_validator("name", "callsign", "destination")
    @classmethod
    def _validate_text(cls, value: str | None) -> str | None:
        """Strip AIS padding and collapse blank strings to None."""
        return _clean_optional_text(value)


def _as_optional_float(value: object) -> float | None:
    """Convert an arbitrary JSON scalar to float when numeric."""
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    return None


def _as_optional_int(value: object) -> int | None:
    """Convert an arbitrary JSON scalar to int when integral."""
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, int):
        return value
    return None


def _parse_dimension_mapping(raw: object) -> VesselDimensions | None:
    """Parse an AIS Dimension dictionary into ``VesselDimensions`` or None."""
    if not isinstance(raw, Mapping):
        return None
    dim_ints: dict[str, int] = {}
    for axis in ("A", "B", "C", "D"):
        val = _as_optional_int(raw.get(axis))
        dim_ints[axis] = 0 if val is None else val
    return VesselDimensions.from_ais_dimension(dim_ints)


def parse_openwaters_message(
    payload: Mapping[str, object],
) -> DynamicAISUpdate | StaticAISUpdate | None:
    """Parse an OpenWaters AIS JSON event into a typed dynamic or static update.

    Supports AIS Message Types 1, 2, 3 (dynamic position reports) and Types 5
    and 24 Part A/B (static voyage/vessel data). Returns ``None`` for
    unsupported message types or messages missing required coordinates/MMSI.
    """
    raw_msg = payload.get("message")
    if not isinstance(raw_msg, Mapping):
        return None

    mmsi = _as_optional_int(payload.get("mmsi")) or _as_optional_int(
        raw_msg.get("UserID")
    )
    if mmsi is None or not 100_000_000 <= mmsi <= 999_999_999:
        return None

    raw_time = payload.get("time")
    if not isinstance(raw_time, (str, datetime)):
        return None
    timestamp = parse_ais_timestamp(raw_time)

    msg_id = _as_optional_int(raw_msg.get("MessageID"))
    if msg_id in (1, 2, 3):
        lat = _as_optional_float(raw_msg.get("Latitude"))
        if lat is None:
            lat = _as_optional_float(payload.get("lat"))
        lon = _as_optional_float(raw_msg.get("Longitude"))
        if lon is None:
            lon = _as_optional_float(payload.get("lon"))
        if lat is None or lon is None or not (-90.0 <= lat <= 90.0):
            return None
        if not (-180.0 <= lon <= 180.0):
            return None

        sog = _as_optional_float(raw_msg.get("Sog"))
        if sog is not None and not (0.0 <= sog <= 102.2):
            sog = None

        cog = _as_optional_float(raw_msg.get("Cog"))
        if cog is not None and not (0.0 <= cog < 360.0):
            cog = None

        heading = _as_optional_float(raw_msg.get("TrueHeading"))
        if heading is not None and not (0.0 <= heading < 360.0):
            heading = None

        rot = _as_optional_float(raw_msg.get("RateOfTurn"))
        if rot is not None and not (-127.0 <= rot <= 127.0):
            rot = None

        nav_status = _as_optional_int(raw_msg.get("NavigationalStatus"))
        if nav_status is not None and not (0 <= nav_status <= 15):
            nav_status = None

        return DynamicAISUpdate(
            mmsi=mmsi,
            lat=lat,
            lon=lon,
            sog=sog,
            cog=cog,
            heading=heading,
            rot=rot,
            nav_status=nav_status,
            timestamp=timestamp,
            message_id=cast(Literal[1, 2, 3], msg_id),
        )

    if msg_id in (5, 24):
        report_a = raw_msg.get("ReportA")
        report_b = raw_msg.get("ReportB")

        raw_name = raw_msg.get("Name")
        if raw_name is None and isinstance(report_a, Mapping):
            raw_name = report_a.get("Name")
        name = raw_name if isinstance(raw_name, str) else None

        raw_callsign = raw_msg.get("CallSign")
        if raw_callsign is None and isinstance(report_b, Mapping):
            raw_callsign = report_b.get("CallSign")
        callsign = raw_callsign if isinstance(raw_callsign, str) else None

        raw_dest = raw_msg.get("Destination")
        destination = raw_dest if isinstance(raw_dest, str) else None

        imo = _as_optional_int(raw_msg.get("ImoNumber"))
        if imo is not None and not (1_000_000 <= imo <= 9_999_999):
            imo = None

        ship_type = _as_optional_int(raw_msg.get("Type"))
        if ship_type is None:
            ship_type = _as_optional_int(raw_msg.get("ShipType"))
        if ship_type is None and isinstance(report_b, Mapping):
            ship_type = _as_optional_int(report_b.get("ShipType"))
        if ship_type is not None and not (1 <= ship_type <= 255):
            ship_type = None

        raw_dim = raw_msg.get("Dimension")
        if raw_dim is None and isinstance(report_b, Mapping):
            raw_dim = report_b.get("Dimension")
        dimensions = _parse_dimension_mapping(raw_dim)

        draught = _as_optional_float(raw_msg.get("MaximumStaticDraught"))
        if draught is not None and not (0.0 < draught <= 50.0):
            draught = None

        part_raw = _as_optional_int(raw_msg.get("PartNumber"))
        part_number: Literal[0, 1] | None = (
            cast(Literal[0, 1], part_raw) if part_raw in (0, 1) else None
        )

        return StaticAISUpdate(
            mmsi=mmsi,
            name=name,
            imo=imo,
            callsign=callsign,
            ship_type=ship_type,
            dimensions=dimensions,
            draught=draught,
            destination=destination,
            timestamp=timestamp,
            message_id=cast(Literal[5, 24], msg_id),
            part_number=part_number,
        )

    return None


def merge_dynamic_update(
    current: VesselState | None,
    update: DynamicAISUpdate,
    *,
    received_at: datetime | None = None,
) -> VesselState:
    """Merge a dynamic AIS update (Types 1/2/3) while preserving static fields.

    Omitted (``None``) dynamic kinematic fields (``sog``, ``cog``, ``heading``,
    ``rot``, ``nav_status``) preserve their existing values. Out-of-order
    dynamic updates whose timestamp is strictly earlier than
    ``current.timestamp`` are ignored deterministically so vessel position and
    kinematics never regress.
    """
    updated_at = (
        _ensure_utc(received_at) if received_at is not None else (update.timestamp)
    )
    if current is None:
        return VesselState(
            mmsi=update.mmsi,
            lat=update.lat,
            lon=update.lon,
            sog=update.sog,
            cog=update.cog,
            heading=update.heading,
            rot=update.rot,
            nav_status=update.nav_status,
            timestamp=update.timestamp,
            stale=False,
            last_updated_at=updated_at,
            position_source="ais",
        )

    if current.mmsi != update.mmsi:
        raise ValueError(
            f"MMSI mismatch: state has {current.mmsi}, update has {update.mmsi}"
        )

    if update.timestamp < current.timestamp:
        return current

    return current.model_copy(
        update={
            "lat": update.lat,
            "lon": update.lon,
            "sog": update.sog if update.sog is not None else current.sog,
            "cog": update.cog if update.cog is not None else current.cog,
            "heading": (
                update.heading if update.heading is not None else current.heading
            ),
            "rot": update.rot if update.rot is not None else current.rot,
            "nav_status": (
                update.nav_status
                if update.nav_status is not None
                else current.nav_status
            ),
            "timestamp": update.timestamp,
            "stale": False,
            "last_updated_at": updated_at,
            "position_source": "ais",
        }
    )


def merge_static_update(
    current: VesselState,
    update: StaticAISUpdate,
    *,
    field_timestamps: Mapping[str, datetime] | None = None,
    received_at: datetime | None = None,
) -> VesselState:
    """Merge a static AIS update (Types 5/24) without overwriting fields with None.

    Uses the newer timestamp from ``current.static_field_timestamps`` and
    ``field_timestamps`` (when supplied) so an out-of-order static update only
    overwrites a field if the incoming timestamp is at least as recent as the
    recorded timestamp for that field (or the current field value is ``None``).
    Accepted updates advance ``static_field_timestamps`` on the returned state.
    """
    if current.mmsi != update.mmsi:
        raise ValueError(
            f"MMSI mismatch: state has {current.mmsi}, update has {update.mmsi}"
        )

    merged_timestamps: dict[str, datetime] = dict(current.static_field_timestamps)
    updates: dict[str, object] = {}
    for field_name in _STATIC_FIELDS:
        incoming = getattr(update, field_name)
        if incoming is None:
            continue
        existing = getattr(current, field_name)
        state_ts = current.static_field_timestamps.get(field_name)
        caller_ts = (
            field_timestamps.get(field_name) if field_timestamps is not None else None
        )
        if state_ts is not None and caller_ts is not None:
            recorded_ts: datetime | None = max(state_ts, caller_ts)
        else:
            recorded_ts = state_ts if state_ts is not None else caller_ts
        if (
            existing is not None
            and recorded_ts is not None
            and update.timestamp < recorded_ts
        ):
            continue
        updates[field_name] = incoming
        merged_timestamps[field_name] = (
            update.timestamp
            if recorded_ts is None or update.timestamp >= recorded_ts
            else recorded_ts
        )

    if not updates:
        return current

    updates["static_field_timestamps"] = merged_timestamps
    if received_at is not None:
        updates["last_updated_at"] = _ensure_utc(received_at)

    return current.model_copy(update=updates)


class VesselStateMerger:
    """Deterministic per-MMSI coordinator for merging dynamic and static AIS updates."""

    def __init__(self, store: RedisStateStore | None = None) -> None:
        """Initialize the merger with an optional backing ``RedisStateStore``."""
        self._store = store
        self._states: dict[int, VesselState] = {}
        self._static_timestamps: dict[int, dict[str, datetime]] = {}
        self._pending_static: dict[int, list[StaticAISUpdate]] = {}

    def get_state(self, mmsi: int) -> VesselState | None:
        """Return the latest merged ``VesselState`` for ``mmsi``, if known."""
        if mmsi in self._states:
            return self._states[mmsi]
        if self._store is not None:
            loaded = self._store.read_state(mmsi)
            if loaded is not None:
                self._states[mmsi] = loaded
                if loaded.static_field_timestamps:
                    self._static_timestamps[mmsi] = dict(loaded.static_field_timestamps)
                return loaded
        return None

    def apply_dynamic(
        self,
        update: DynamicAISUpdate,
        *,
        received_at: datetime | None = None,
    ) -> VesselState:
        """Apply a Type 1/2/3 dynamic update and any buffered static updates."""
        current = self.get_state(update.mmsi)
        merged = merge_dynamic_update(current, update, received_at=received_at)

        pending = self._pending_static.pop(update.mmsi, [])
        if pending:
            for static_upd in sorted(pending, key=lambda item: item.timestamp):
                merged = self._apply_static_to_state(
                    merged, static_upd, received_at=received_at
                )

        self._states[update.mmsi] = merged
        if self._store is not None:
            self._store.write_state(merged)
        return merged

    def apply_static(
        self,
        update: StaticAISUpdate,
        *,
        received_at: datetime | None = None,
    ) -> VesselState | None:
        """Apply a Type 5/24 static update, or buffer it until a position arrives."""
        current = self.get_state(update.mmsi)
        if current is None:
            self._pending_static.setdefault(update.mmsi, []).append(update)
            return None

        merged = self._apply_static_to_state(current, update, received_at=received_at)
        self._states[update.mmsi] = merged
        if self._store is not None:
            self._store.write_state(merged)
        return merged

    def apply_openwaters_message(
        self,
        payload: Mapping[str, object],
        *,
        received_at: datetime | None = None,
    ) -> VesselState | None:
        """Parse and apply an OpenWaters AIS JSON message."""
        parsed = parse_openwaters_message(payload)
        if isinstance(parsed, DynamicAISUpdate):
            return self.apply_dynamic(parsed, received_at=received_at)
        if isinstance(parsed, StaticAISUpdate):
            return self.apply_static(parsed, received_at=received_at)
        return None

    def _apply_static_to_state(
        self,
        current: VesselState,
        update: StaticAISUpdate,
        *,
        received_at: datetime | None = None,
    ) -> VesselState:
        """Merge a static update into ``current`` and advance per-field timestamps."""
        field_ts = self._static_timestamps.setdefault(
            update.mmsi, dict(current.static_field_timestamps)
        )
        merged = merge_static_update(
            current,
            update,
            field_timestamps=field_ts,
            received_at=received_at,
        )
        field_ts.update(merged.static_field_timestamps)
        return merged
