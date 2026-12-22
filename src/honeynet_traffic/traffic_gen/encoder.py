"""Encode P2-1 vessel snapshots into Class A AIS sentences."""

from __future__ import annotations

import math
from typing import Literal

from pyais.encode import encode_dict
from pyais.util import SIX_BIT_ENCODING

from honeynet_traffic.state.models import VesselState

_ROT_SCALE = 4.733
_ROT_UNAVAILABLE = -128
_SOG_UNAVAILABLE = 102.3
_COG_UNAVAILABLE = 360.0
_HEADING_UNAVAILABLE = 511
_STATUS_UNAVAILABLE = 15
_ESTIMATED_POSITION_SECOND = 62
_MAX_DRAUGHT_M = 25.5


def _pyais_turn(raw: float | None) -> float:
    """Adapt a signed AIS rate-of-turn code to the pyais input convention."""
    if raw is None:
        return _ROT_UNAVAILABLE
    if raw != int(raw):
        raise ValueError("rate of turn must be an integer AIS code")
    if abs(raw) == 127:
        return raw  # pyais accepts the two direction-only codes directly.
    # pyais converts physical degrees per minute back into the wire code.
    return math.copysign((raw / _ROT_SCALE) ** 2, raw)


def _ais_text(value: str | None, width: int) -> str:
    """Fit text to an AIS field and substitute unsupported characters."""
    text = (value or "").upper()[:width]
    return "".join(char if char in SIX_BIT_ENCODING else "?" for char in text)


def encode_position_report(
    state: VesselState, *, message_type: Literal[1, 2, 3] = 1
) -> str:
    """Encode a Type 1, 2, or 3 position report from a single snapshot.

    Rate of turn is a signed AIS wire code. Missing kinematics use the AIS
    unavailable values. The reported second identifies estimated positions
    with AIS code 62. The full timestamp stays on the snapshot.
    """
    if type(message_type) is not int or message_type not in (1, 2, 3):
        raise ValueError("position report must be AIS Type 1, 2, or 3")

    speed = _SOG_UNAVAILABLE if state.sog is None else round(state.sog * 10) / 10
    course = (
        _COG_UNAVAILABLE if state.cog is None else (round(state.cog * 10) % 3600) / 10
    )
    heading = (
        _HEADING_UNAVAILABLE if state.heading is None else round(state.heading) % 360
    )
    status = _STATUS_UNAVAILABLE if state.nav_status is None else state.nav_status
    second = (
        _ESTIMATED_POSITION_SECOND
        if state.position_source == "dead_reckoning"
        else state.timestamp.second
    )
    (sentence,) = encode_dict(
        {
            "msg_type": message_type,
            "mmsi": state.mmsi,
            "lat": state.lat,
            "lon": state.lon,
            "speed": speed,
            "course": course,
            "heading": heading,
            "turn": _pyais_turn(state.rot),
            "status": status,
            "second": second,
            "maneuver": 0,  # Maneuver indicator unavailable.
        },
        sentence_type="VDM",
    )
    return sentence


def encode_static_report(state: VesselState, *, sequence_id: int) -> tuple[str, str]:
    """Encode a Type 5 report as two ordered fragments with the caller's ID.

    Missing static data uses AIS defaults. Draught above 25.5 m is encoded as
    25.5 m or greater. pyais normalizes reserved and unrecognized ship type codes.
    """
    if type(sequence_id) is not int or not 0 <= sequence_id <= 9:
        raise ValueError("Type 5 sequence ID must be an integer from 0 to 9")

    dimensions = state.dimensions
    first, second = encode_dict(
        {
            "msg_type": 5,
            "mmsi": state.mmsi,
            "imo": state.imo or 0,
            "callsign": _ais_text(state.callsign, 7),
            "shipname": _ais_text(state.name, 20),
            "ship_type": state.ship_type or 0,
            "to_bow": dimensions.to_bow if dimensions is not None else 0,
            "to_stern": dimensions.to_stern if dimensions is not None else 0,
            "to_port": dimensions.to_port if dimensions is not None else 0,
            "to_starboard": dimensions.to_starboard if dimensions is not None else 0,
            "draught": min(round((state.draught or 0) * 10) / 10, _MAX_DRAUGHT_M),
            "destination": _ais_text(state.destination, 20),
            "hour": 24,  # ETA unavailable.
            "minute": 60,
            "dte": True,  # Data terminal unavailable.
        },
        sentence_type="VDM",
        seq_id=sequence_id,
    )
    return first, second
