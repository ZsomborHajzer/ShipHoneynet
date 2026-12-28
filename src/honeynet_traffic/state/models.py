"""Pydantic models for canonical vessel state stored in Redis."""

from __future__ import annotations

import json
import math
from collections.abc import Mapping
from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

PositionSourceKind = Literal["ais", "rest", "bbox", "user", "dead_reckoning"]

_OPTIONAL_FLOAT_FIELDS = frozenset({"sog", "cog", "heading", "rot", "draught"})
_OPTIONAL_INT_FIELDS = frozenset({"nav_status", "imo", "ship_type"})
_OPTIONAL_STR_FIELDS = frozenset({"name", "callsign", "destination"})
_STATIC_FIELD_NAMES = frozenset(
    {"name", "imo", "callsign", "ship_type", "dimensions", "draught", "destination"}
)


def _ensure_utc(value: datetime) -> datetime:
    """Validate that a datetime is timezone-aware and normalize it to UTC."""
    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError("datetime must be timezone-aware (UTC)")
    return value.astimezone(UTC)


def _decode_redis_token(token: str | bytes) -> str:
    """Decode a Redis key or value to UTF-8 text."""
    if isinstance(token, bytes):
        return token.decode("utf-8")
    return token


def _clean_optional_text(value: str | None) -> str | None:
    """Strip AIS text padding and map blank strings to None."""
    if value is None:
        return None
    cleaned = value.strip().rstrip("@").strip()
    return cleaned or None


class VesselDimensions(BaseModel):
    """Vessel reference-point dimensions in meters (AIS A/B/C/D)."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    to_bow: int = Field(ge=0, le=511, description="Distance to bow in meters (AIS A).")
    to_stern: int = Field(
        ge=0, le=511, description="Distance to stern in meters (AIS B)."
    )
    to_port: int = Field(ge=0, le=63, description="Distance to port in meters (AIS C).")
    to_starboard: int = Field(
        ge=0, le=63, description="Distance to starboard in meters (AIS D)."
    )

    @property
    def length(self) -> int:
        """Return overall vessel length in meters."""
        return self.to_bow + self.to_stern

    @property
    def beam(self) -> int:
        """Return overall vessel beam (width) in meters."""
        return self.to_port + self.to_starboard

    @classmethod
    def from_ais_dimension(
        cls, raw: Mapping[str, int] | None
    ) -> VesselDimensions | None:
        """Build VesselDimensions from an AIS Dimension dict ({A, B, C, D}).

        Returns None when the mapping is missing or all four offsets are zero
        (AIS convention for unknown dimensions).
        """
        if not raw:
            return None
        to_bow = int(raw.get("A", 0))
        to_stern = int(raw.get("B", 0))
        to_port = int(raw.get("C", 0))
        to_starboard = int(raw.get("D", 0))
        if to_bow == 0 and to_stern == 0 and to_port == 0 and to_starboard == 0:
            return None
        return cls(
            to_bow=to_bow,
            to_stern=to_stern,
            to_port=to_port,
            to_starboard=to_starboard,
        )


class VesselState(BaseModel):
    """Canonical vessel state vector shared via Redis hash ``state:<mmsi>``."""

    model_config = ConfigDict(extra="forbid", validate_assignment=True)

    # Dynamic kinematic fields (AIS Types 1/2/3)
    mmsi: int = Field(
        ge=100_000_000,
        le=999_999_999,
        description="9-digit Maritime Mobile Service Identity.",
    )
    lat: float = Field(ge=-90.0, le=90.0, description="Latitude in decimal degrees.")
    lon: float = Field(ge=-180.0, le=180.0, description="Longitude in decimal degrees.")
    sog: float | None = Field(
        default=None,
        ge=0.0,
        le=102.2,
        description="Speed over ground in knots.",
    )
    cog: float | None = Field(
        default=None,
        ge=0.0,
        lt=360.0,
        description="Course over ground in degrees.",
    )
    heading: float | None = Field(
        default=None,
        ge=0.0,
        lt=360.0,
        description="True heading in degrees.",
    )
    rot: float | None = Field(
        default=None,
        ge=-127.0,
        le=127.0,
        description="Rate of turn (AIS encoded or deg/min).",
    )
    nav_status: int | None = Field(
        default=None,
        ge=0,
        le=15,
        description="ITU-R M.1371 navigational status code (0-15).",
    )
    timestamp: datetime = Field(description="UTC timestamp of the vessel position fix.")

    # Static vessel metadata (AIS Types 5/24)
    name: str | None = Field(default=None, description="Vessel name.")
    imo: int | None = Field(
        default=None,
        ge=1_000_000,
        le=9_999_999,
        description="7-digit IMO ship identification number.",
    )
    callsign: str | None = Field(default=None, description="Radio call sign.")
    ship_type: int | None = Field(
        default=None,
        ge=0,
        le=255,
        description="AIS ship and cargo type code.",
    )
    dimensions: VesselDimensions | None = Field(
        default=None,
        description="Vessel dimensions relative to AIS antenna.",
    )
    draught: float | None = Field(
        default=None,
        ge=0.0,
        le=50.0,
        description="Maximum present static draught in meters.",
    )
    destination: str | None = Field(default=None, description="Reported destination.")

    # State lifecycle metadata
    stale: bool = Field(
        default=False,
        description="True when no fresh update arrived within the gap threshold.",
    )
    last_updated_at: datetime | None = Field(
        default=None,
        description="UTC timestamp of the most recent state write or refresh.",
    )
    position_source: PositionSourceKind = Field(
        default="ais",
        description="Origin of the current position fix.",
    )
    static_field_timestamps: dict[str, datetime] = Field(
        default_factory=dict,
        description="UTC timestamp of the most recent update for each static field.",
    )

    @field_validator("lat", "lon", "sog", "cog", "heading", "rot", "draught")
    @classmethod
    def _validate_finite_float(cls, value: float | None) -> float | None:
        """Reject NaN and infinite floating-point values."""
        if value is not None and not math.isfinite(value):
            raise ValueError("value must be finite")
        return value

    @field_validator("timestamp")
    @classmethod
    def _validate_timestamp(cls, value: datetime) -> datetime:
        """Ensure the fix timestamp is timezone-aware and normalized to UTC."""
        return _ensure_utc(value)

    @field_validator("last_updated_at")
    @classmethod
    def _validate_last_updated_at(cls, value: datetime | None) -> datetime | None:
        """Ensure last_updated_at, when present, is normalized to UTC."""
        if value is None:
            return None
        return _ensure_utc(value)

    @field_validator("name", "callsign", "destination")
    @classmethod
    def _validate_optional_text(cls, value: str | None) -> str | None:
        """Trim whitespace/AIS padding and collapse blank strings to None."""
        return _clean_optional_text(value)

    @field_validator("static_field_timestamps")
    @classmethod
    def _validate_static_field_timestamps(
        cls, value: dict[str, datetime]
    ) -> dict[str, datetime]:
        """Validate static field keys and normalize all timestamps to UTC."""
        normalized: dict[str, datetime] = {}
        for field_name, ts in value.items():
            if field_name not in _STATIC_FIELD_NAMES:
                raise ValueError(f"unknown static field timestamp key: {field_name!r}")
            normalized[field_name] = _ensure_utc(ts)
        return normalized

    def to_redis_mapping(self) -> dict[str, str]:
        """Serialize the vessel state to a flat Redis hash mapping."""
        return {
            "mmsi": str(self.mmsi),
            "lat": repr(self.lat),
            "lon": repr(self.lon),
            "sog": "" if self.sog is None else repr(self.sog),
            "cog": "" if self.cog is None else repr(self.cog),
            "heading": "" if self.heading is None else repr(self.heading),
            "rot": "" if self.rot is None else repr(self.rot),
            "nav_status": "" if self.nav_status is None else str(self.nav_status),
            "timestamp": self.timestamp.astimezone(UTC).isoformat(),
            "name": "" if self.name is None else self.name,
            "imo": "" if self.imo is None else str(self.imo),
            "callsign": "" if self.callsign is None else self.callsign,
            "ship_type": "" if self.ship_type is None else str(self.ship_type),
            "dimensions": (
                "" if self.dimensions is None else self.dimensions.model_dump_json()
            ),
            "draught": "" if self.draught is None else repr(self.draught),
            "destination": "" if self.destination is None else self.destination,
            "stale": "true" if self.stale else "false",
            "last_updated_at": (
                ""
                if self.last_updated_at is None
                else self.last_updated_at.astimezone(UTC).isoformat()
            ),
            "position_source": self.position_source,
            "static_field_timestamps": (
                ""
                if not self.static_field_timestamps
                else json.dumps(
                    {
                        field: ts.astimezone(UTC).isoformat()
                        for field, ts in sorted(self.static_field_timestamps.items())
                    }
                )
            ),
        }

    @classmethod
    def from_redis_mapping(
        cls,
        data: (
            Mapping[str, str]
            | Mapping[bytes, bytes]
            | Mapping[str | bytes, str | bytes]
        ),
    ) -> VesselState:
        """Deserialize and validate a VesselState from a Redis hash mapping."""
        if not data:
            raise ValueError("cannot deserialize VesselState from an empty mapping")

        decoded: dict[str, str] = {
            _decode_redis_token(key): _decode_redis_token(val)
            for key, val in data.items()
        }

        parsed: dict[str, object] = {}
        for key, raw_value in decoded.items():
            if key in _OPTIONAL_FLOAT_FIELDS:
                parsed[key] = None if raw_value == "" else float(raw_value)
            elif key in _OPTIONAL_INT_FIELDS:
                parsed[key] = None if raw_value == "" else int(raw_value)
            elif key in _OPTIONAL_STR_FIELDS:
                parsed[key] = None if raw_value == "" else raw_value
            elif key == "dimensions":
                parsed[key] = (
                    None
                    if raw_value == ""
                    else VesselDimensions.model_validate_json(raw_value)
                )
            elif key == "last_updated_at":
                parsed[key] = (
                    None if raw_value == "" else datetime.fromisoformat(raw_value)
                )
            elif key == "stale":
                lowered = raw_value.strip().lower()
                if lowered not in {"true", "false", "1", "0"}:
                    raise ValueError(f"invalid boolean for stale: {raw_value!r}")
                parsed[key] = lowered in {"true", "1"}
            elif key == "mmsi":
                parsed[key] = int(raw_value)
            elif key in {"lat", "lon"}:
                parsed[key] = float(raw_value)
            elif key == "timestamp":
                parsed[key] = datetime.fromisoformat(raw_value)
            elif key == "static_field_timestamps":
                if raw_value == "":
                    parsed[key] = {}
                else:
                    loaded_ts: object = json.loads(raw_value)
                    if not isinstance(loaded_ts, Mapping):
                        raise TypeError("static_field_timestamps must be a JSON object")
                    parsed_ts: dict[str, datetime] = {}
                    for field_name, ts_raw in loaded_ts.items():
                        if not isinstance(field_name, str) or not isinstance(
                            ts_raw, str
                        ):
                            raise TypeError(
                                "static_field_timestamps entries must map strings "
                                "to ISO timestamps"
                            )
                        parsed_ts[field_name] = datetime.fromisoformat(ts_raw)
                    parsed[key] = parsed_ts
            else:
                parsed[key] = raw_value

        return cls.model_validate(parsed)
