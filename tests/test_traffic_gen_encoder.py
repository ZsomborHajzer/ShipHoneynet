"""Verify the AIS payload and NMEA envelope produced by the traffic encoder."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Literal

import pytest
from pyais import decode
from pyais.decode import decode_nmea_and_ais
from pyais.messages import AISSentence, MessageType1, MessageType5

from honeynet_traffic.state.models import VesselDimensions, VesselState
from honeynet_traffic.traffic_gen.encoder import (
    encode_position_report,
    encode_static_report,
)
from honeynet_traffic.traffic_gen.ship import ShipStateModel

_START = datetime(2026, 12, 21, 12, 7, 42, tzinfo=UTC)
_MMSI = 244710742


@pytest.fixture
def snapshot() -> VesselState:
    """Provide one populated snapshot with values at representative precision."""
    return VesselState(
        mmsi=_MMSI,
        lat=-33.8698421,
        lon=151.2106948,
        sog=12.46,
        cog=253.24,
        heading=254.8,
        rot=-31,
        nav_status=8,
        timestamp=_START,
        name="TEST VESSEL",
        imo=9268863,
        callsign="PE7941",
        ship_type=60,
        dimensions=VesselDimensions(to_bow=36, to_stern=36, to_port=7, to_starboard=8),
        draught=4.26,
        destination="SYDNEY",
    )


def _position_message(sentence: str) -> MessageType1:
    message = decode(sentence, error_if_checksum_invalid=True)
    assert isinstance(message, MessageType1)
    return message


def _static_message(parts: tuple[str, str]) -> MessageType5:
    message = decode(*parts, error_if_checksum_invalid=True)
    assert isinstance(message, MessageType5)
    return message


@pytest.mark.parametrize("message_type", [1, 2, 3])
def test_position_report_round_trip(
    snapshot: VesselState, message_type: Literal[1, 2, 3]
) -> None:
    """Decode each supported dynamic type from one checksummed AIVDM sentence."""
    sentence = encode_position_report(snapshot, message_type=message_type)
    assert sentence.startswith("!AIVDM,1,1,,A,")
    report = _position_message(sentence)
    assert report.msg_type == message_type
    assert report.mmsi == snapshot.mmsi
    assert report.lat == pytest.approx(snapshot.lat, abs=1.2e-6)
    assert report.lon == pytest.approx(snapshot.lon, abs=1.2e-6)
    assert report.speed == 12.5
    assert report.course == 253.2
    assert report.heading == 255
    assert report.status == snapshot.nav_status
    assert report.second == snapshot.timestamp.second


def test_rate_of_turn_preserves_signed_wire_codes(snapshot: VesselState) -> None:
    """Check all defined signed codes without relying on rounded pyais deg/min."""
    for code in range(-128, 128):
        snapshot.rot = None if code == -128 else code
        envelope, _ = decode_nmea_and_ais(
            encode_position_report(snapshot), error_if_checksum_invalid=True
        )
        assert isinstance(envelope, AISSentence)
        assert envelope.bv.get_signed(42, 8) == code


def test_position_report_distinguishes_unavailable_values_from_zero() -> None:
    """Keep unknown kinematics distinct from a stationary vessel at the origin."""
    state = VesselState(mmsi=_MMSI, lat=0.0, lon=0.0, timestamp=_START)
    missing = _position_message(encode_position_report(state))
    assert (missing.lat, missing.lon) == (0.0, 0.0)
    assert (missing.speed, missing.course, missing.heading, missing.status) == (
        102.3,
        360.0,
        511,
        15,
    )
    state.sog = state.cog = state.heading = state.rot = 0.0
    state.nav_status = 0
    stationary = _position_message(encode_position_report(state))
    assert (
        stationary.speed,
        stationary.course,
        stationary.heading,
        stationary.turn,
    ) == (0.0, 0.0, 0, 0.0)
    assert stationary.status == 0


def test_position_report_wraps_rounding_at_north(snapshot: VesselState) -> None:
    """Keep a course near 360 degrees distinct from the unavailable code."""
    snapshot.cog = 359.99
    snapshot.heading = 359.7
    snapshot.sog = 102.2
    report = _position_message(encode_position_report(snapshot))
    assert (report.course, report.heading, report.speed) == (0.0, 0, 102.2)


def test_position_report_rejects_wrong_type_and_fractional_rot(
    snapshot: VesselState,
) -> None:
    """Reject an invalid type and an ambiguous non-integral raw ROT value."""
    with pytest.raises(ValueError, match="Type 1, 2, or 3"):
        encode_position_report(snapshot, message_type=5)  # type: ignore[arg-type]
    snapshot.rot = 5.5
    with pytest.raises(ValueError, match="integer AIS code"):
        encode_position_report(snapshot)


def test_dead_reckoning_snapshot_consistency(snapshot: VesselState) -> None:
    """Compare decoded AIS to the tick that future NMEA formatters will receive."""
    ship = ShipStateModel(snapshot.mmsi)
    ship.tick(_START, snapshot)
    tick = ship.tick(_START + timedelta(seconds=90))
    assert tick is not None and tick.sog is not None
    assert tick.lon != snapshot.lon
    original_tick = tick.model_copy()
    report = _position_message(encode_position_report(tick))
    assert report.lat == pytest.approx(tick.lat, abs=1.2e-6)
    assert report.lon == pytest.approx(tick.lon, abs=1.2e-6)
    assert report.speed == pytest.approx(tick.sog, abs=0.051)
    assert report.second == 62
    assert tick == original_tick


def test_static_report_round_trip(snapshot: VesselState) -> None:
    """Decode a Type 5 report with both fragments and the requested sequence ID."""
    parts = encode_static_report(snapshot, sequence_id=7)
    assert parts[0].startswith("!AIVDM,2,1,7,A,")
    assert parts[1].startswith("!AIVDM,2,2,7,A,")
    assert all(
        len(line) <= 80 and "\r" not in line and "\n" not in line for line in parts
    )
    report = _static_message(parts)
    assert (report.msg_type, report.mmsi, report.imo) == (
        5,
        snapshot.mmsi,
        snapshot.imo,
    )
    assert report.callsign == snapshot.callsign
    assert report.shipname == snapshot.name
    assert report.ship_type == snapshot.ship_type
    assert snapshot.dimensions is not None
    assert (report.to_bow, report.to_stern, report.to_port, report.to_starboard) == (
        snapshot.dimensions.to_bow,
        snapshot.dimensions.to_stern,
        snapshot.dimensions.to_port,
        snapshot.dimensions.to_starboard,
    )
    assert (report.draught, report.destination) == (4.3, snapshot.destination)
    assert (report.month, report.day, report.hour, report.minute) == (0, 0, 24, 60)
    assert report.dte


def test_static_report_handles_missing_and_out_of_range_fields(
    snapshot: VesselState,
) -> None:
    """Use encoded defaults and keep oversized static fields within AIS limits."""
    empty = VesselState(mmsi=_MMSI, lat=0, lon=0, timestamp=_START)
    missing = _static_message(encode_static_report(empty, sequence_id=0))
    assert (missing.imo, missing.shipname, missing.callsign, missing.destination) == (
        0,
        "",
        "",
        "",
    )
    assert (
        missing.to_bow,
        missing.to_stern,
        missing.to_port,
        missing.to_starboard,
    ) == (0, 0, 0, 0)
    assert (missing.ship_type, missing.draught) == (0, 0.0)

    snapshot.name = "test vessel 1234567890 extra"
    snapshot.callsign = "tést98765"
    snapshot.destination = "port with a very long name"
    snapshot.draught = 50
    snapshot.ship_type = 227
    report = _static_message(encode_static_report(snapshot, sequence_id=9))
    assert report.shipname == "TEST VESSEL 12345678"
    assert report.callsign == "T?ST987"
    assert report.destination == "PORT WITH A VERY LON"
    assert (report.draught, report.ship_type) == (25.5, 0)


@pytest.mark.parametrize("sequence_id", [-1, 10, True])
def test_static_report_rejects_invalid_sequence_id(
    snapshot: VesselState, sequence_id: int
) -> None:
    """Require a single numeric sequence digit on both fragments."""
    with pytest.raises(ValueError, match="sequence ID"):
        encode_static_report(snapshot, sequence_id=sequence_id)
