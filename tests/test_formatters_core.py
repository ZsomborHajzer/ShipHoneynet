"""Verify core NMEA fields, checksums and agreement with AIS."""

from datetime import UTC, datetime, timedelta
from functools import reduce
from operator import xor

import pytest
from pyais import decode
from pyais.messages import MessageType1

from honeynet_traffic.state.models import PositionSourceKind, VesselState
from honeynet_traffic.traffic_gen.encoder import encode_position_report
from honeynet_traffic.traffic_gen.formatters import (
    format_dbt,
    format_dpt,
    format_gga,
    format_hdt,
    format_rmc,
    format_rot,
    format_snapshot,
    format_vtg,
)
from honeynet_traffic.traffic_gen.ship import ShipStateModel


@pytest.fixture
def state() -> VesselState:
    """Provide a fix with distinct true heading and course."""
    return VesselState(
        mmsi=244710742,
        timestamp=datetime(1994, 3, 23, 12, 35, 19, tzinfo=UTC),
        lat=48 + 7.038 / 60,
        lon=11 + 31 / 60,
        sog=22.4,
        cog=84.4,
        heading=85.1,
        rot=-10,
    )


def _fields(sentence: str) -> list[str]:
    assert sentence.startswith("$") and len(sentence.encode("ascii")) + 2 <= 82
    assert "\r" not in sentence and "\n" not in sentence
    body, checksum = sentence[1:].split("*")
    assert checksum == f"{reduce(xor, map(ord, body)):02X}"
    return body.split(",")


def test_reference_sentences(state: VesselState) -> None:
    """Pin all seven wire formats, including blank fields and a padded checksum."""
    original = state.model_copy(deep=True)
    expected = (
        "$GPGGA,123519,4807.0380,N,01131.0000,E,1,,,,M,,M,,*53",
        "$GPRMC,123519,A,4807.0380,N,01131.0000,E,22.4,84.4,230394,,,A*7C",
        "$GPVTG,84.4,T,,M,22.4,N,41.5,K,A*31",
        "$GPHDT,85.1,T*09",
        "$GPROT,-4.46,A*2A",
        "$SDDPT,18.3,,*6F",
        "$SDDBT,60.0,f,18.3,M,10.0,F*3B",
    )
    for _ in range(2):
        sentences = format_snapshot(state, depth_m=18.3)
        assert sentences[2:] == expected
        for sentence in sentences:
            _fields(sentence)
    assert state == original


@pytest.mark.parametrize("source", ["ais", "rest", "bbox", "dead_reckoning", "user"])
@pytest.mark.parametrize("stale", [False, True])
def test_fix_flags(state: VesselState, source: PositionSourceKind, stale: bool) -> None:
    """Keep the virtual receiver's quality, status and modes synchronized."""
    state.position_source = source
    state.stale = stale
    gga, rmc, vtg = map(_fields, format_snapshot(state)[2:5])
    expected = ("7", "V", "M") if source == "user" else ("1", "A", "A")
    assert (gga[6], rmc[2], rmc[-1]) == (("6", "V", "E") if stale else expected)
    assert vtg[-1] == rmc[-1]
    assert gga[2:6] == rmc[3:7]


def test_projection_and_recovery(state: VesselState) -> None:
    """Keep a normal short projection and change mode on staleness and recovery."""
    model = ShipStateModel(state.mmsi)
    start = state.timestamp
    for seconds, stale, mode in [
        (0, False, "A"),
        (1, False, "A"),
        (2, True, "E"),
        (3, False, "A"),
    ]:
        now = start + timedelta(seconds=seconds)
        state.stale = stale
        if seconds == 3:
            state.timestamp = now
        tick = model.tick(now, state)
        assert tick is not None
        rmc = _fields(format_rmc(tick))
        assert rmc[-1] == mode
        assert rmc[1] == now.strftime("%H%M%S")
        ais = decode(encode_position_report(tick))
        assert isinstance(ais, MessageType1)
        assert ais.speed == float(rmc[7])
        assert ais.course == float(rmc[8])
        for coord, decoded in ((rmc[3], ais.lat), (rmc[5], ais.lon)):
            degrees, minutes = divmod(float(coord), 100)
            assert degrees + minutes / 60 == pytest.approx(decoded, abs=0.000003)


def test_boundaries(state: VesselState) -> None:
    """Carry minutes, wrap north and use UTC for the date and time."""
    state.lat, state.lon = -89.99999999, -179.99999999
    state.cog, state.heading = 359.99, 359.99
    state.timestamp = datetime.fromisoformat("2026-12-31T23:00:00-01:00")
    gga = _fields(format_gga(state))
    assert gga[1:6] == ["000000", "9000.0000", "S", "18000.0000", "W"]
    rmc = _fields(format_rmc(state))
    assert rmc[1] == gga[1] and rmc[3:7] == gga[2:6]
    assert rmc[8:10] == ["0.0", "010127"]
    assert _fields(format_hdt(state))[1] == _fields(format_vtg(state))[1] == "0.0"


def test_zero_readings(state: VesselState) -> None:
    """Retain measured zeros in every instrument."""
    state.lat = state.lon = state.sog = state.cog = state.heading = state.rot = 0.0
    gga, rmc, vtg, hdt, rot, dpt, dbt = map(
        _fields, format_snapshot(state, depth_m=0)[2:]
    )
    assert gga[2:6] == ["0000.0000", "N", "00000.0000", "E"]
    assert rmc[7:9] == ["0.0", "0.0"]
    assert vtg[1] == vtg[5] == vtg[7] == hdt[1] == dpt[1] == "0.0"
    assert rot[1] == "0.00"
    assert dbt[1::2] == ["0.0"] * 3


@pytest.mark.parametrize("raw", [None, -127, 127])
def test_missing_turn_and_depth(state: VesselState, raw: float | None) -> None:
    """Omit unavailable readings without using draught for a sounding."""
    state.rot, state.draught = raw, 6.0
    assert [_fields(s)[0] for s in format_snapshot(state)] == [
        "HCHDG",
        "GPGSV",
        "GPGGA",
        "GPRMC",
        "GPVTG",
        "GPHDT",
    ]
    with pytest.raises(ValueError):
        format_rot(state)


def test_missing_heading_and_motion(state: VesselState) -> None:
    """Retain a numeric turn and leave unknown speed and course empty."""
    state.heading = state.sog = state.cog = None
    state.rot = 10
    _, _, rmc, vtg, rot = map(_fields, format_snapshot(state))
    assert rmc[7:9] == ["", ""]
    assert vtg[1:9] == ["", "T", "", "M", "", "N", "", "K"]
    assert rot == ["GPROT", "4.46", "A"]
    with pytest.raises(ValueError):
        format_hdt(state)
    state.rot = 1.5
    with pytest.raises(ValueError):
        format_rot(state)


@pytest.mark.parametrize("depth", [-1, float("inf"), float("nan")])
def test_invalid_depth(state: VesselState, depth: float) -> None:
    """Reject invalid soundings in either depth format."""
    with pytest.raises(ValueError):
        format_dpt(state, depth_m=depth)
    with pytest.raises(ValueError):
        format_dbt(state, depth_m=depth)
