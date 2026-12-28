"""Pure core NMEA formatters for the honeynet's virtual onboard instruments."""

import math
from typing import NamedTuple

from honeynet_traffic.state.models import VesselState
from honeynet_traffic.traffic_gen.checksum import nmea_sentence


class _Fix(NamedTuple):
    quality: int
    status: str
    mode: str


def _fix(state: VesselState) -> _Fix:
    # Short projections between AIS updates are normal for the virtual GPS.
    if state.stale:
        return _Fix(6, "V", "E")
    if state.position_source == "user":
        return _Fix(7, "V", "M")
    return _Fix(1, "A", "A")


def _coordinate(value: float, width: int) -> str:
    # Round before splitting degrees so minutes can never reach 60.0000.
    degrees, minutes = divmod(round(abs(value) * 600_000), 600_000)
    return f"{degrees:0{width}d}{minutes / 10_000:07.4f}"


def _position(state: VesselState) -> str:
    ns = "S" if state.lat < 0 else "N"
    ew = "W" if state.lon < 0 else "E"
    return f"{_coordinate(state.lat, 2)},{ns},{_coordinate(state.lon, 3)},{ew}"


def _angle(value: float | None) -> str:
    return "" if value is None else f"{round(value * 10) % 3600 / 10:.1f}"


def _speed(state: VesselState) -> str:
    return "" if state.sog is None else f"{round(state.sog * 10) / 10:.1f}"


def format_gga(state: VesselState) -> str:
    """Report UTC and position, leaving unknown GPS measurements empty."""
    return nmea_sentence(
        f"GPGGA,{state.timestamp:%H%M%S},{_position(state)},"
        f"{_fix(state).quality},,,,M,,M,,"
    )


def format_rmc(state: VesselState) -> str:
    """Report UTC, position and ground motion without magnetic variation."""
    fix = _fix(state)
    return nmea_sentence(
        f"GPRMC,{state.timestamp:%H%M%S},{fix.status},{_position(state)},"
        f"{_speed(state)},{_angle(state.cog)},{state.timestamp:%d%m%y},,,{fix.mode}"
    )


def format_vtg(state: VesselState) -> str:
    """Report true track and speed over ground in knots and km/h."""
    kmh = "" if state.sog is None else f"{state.sog * 1.852:.1f}"
    return nmea_sentence(
        f"GPVTG,{_angle(state.cog)},T,,M,{_speed(state)},N,{kmh},K,{_fix(state).mode}"
    )


def format_hdt(state: VesselState) -> str:
    """Report true heading when measured, independently of ground track."""
    if state.heading is None:
        raise ValueError("HDT requires true heading")
    return nmea_sentence(f"GPHDT,{_angle(state.heading)},T")


def format_rot(state: VesselState) -> str:
    """Convert a numeric signed AIS turn code to degrees per minute."""
    raw = state.rot
    if raw is None or abs(raw) == 127 or raw != int(raw):
        raise ValueError("ROT requires a numeric integer AIS turn code")
    rate = math.copysign((raw / 4.733) ** 2, raw)
    return nmea_sentence(f"GPROT,{rate:.2f},A")


def _validate_depth(depth_m: float) -> None:
    if not math.isfinite(depth_m) or depth_m < 0:
        raise ValueError("depth must be finite and non-negative")


def format_dpt(state: VesselState, *, depth_m: float) -> str:
    """Report depth below the transducer without an assumed offset or range."""
    _validate_depth(depth_m)
    return nmea_sentence(f"SDDPT,{depth_m:.1f},,")


def format_dbt(state: VesselState, *, depth_m: float) -> str:
    """Report the same sounding in feet, metres and fathoms."""
    _validate_depth(depth_m)
    return nmea_sentence(
        f"SDDBT,{depth_m / 0.3048:.1f},f,{depth_m:.1f},M,{depth_m / 1.8288:.1f},F"
    )


def format_snapshot(
    state: VesselState, *, depth_m: float | None = None
) -> tuple[str, ...]:
    """Return available sentences for one tick, without transport framing."""
    sentences = [format_gga(state), format_rmc(state), format_vtg(state)]
    if state.heading is not None:
        sentences.append(format_hdt(state))
    if state.rot is not None and abs(state.rot) != 127:
        sentences.append(format_rot(state))
    if depth_m is not None:
        sentences.extend(
            (format_dpt(state, depth_m=depth_m), format_dbt(state, depth_m=depth_m))
        )
    return tuple(sentences)
