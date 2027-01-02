"""Verify the NMEA fields used by the legacy VSAT header."""

from datetime import UTC, datetime, timedelta
from functools import reduce
from operator import xor

import pytest

from honeynet_traffic.state.models import VesselState
from honeynet_traffic.traffic_gen.formatters import (
    format_gsv,
    format_hdg,
    format_hdt,
    format_snapshot,
)


@pytest.fixture
def state() -> VesselState:
    """Use a known phase for all four synthetic tracks."""
    return VesselState(
        mmsi=244710742,
        timestamp=datetime(1970, 1, 1, tzinfo=UTC),
        lat=30,
        lon=10,
        heading=350,
        cog=240,
    )


def _fields(sentence: str) -> list[str]:
    assert sentence.startswith("$") and len(sentence.encode("ascii")) <= 80
    body, checksum = sentence[1:].split("*")
    assert checksum == f"{reduce(xor, map(ord, body)):02X}"
    return body.split(",")


def test_header_sequence(state: VesselState) -> None:
    """Supply heading before relative bearing and satellite angles before GGA."""
    original = state.model_copy(deep=True)
    hdg, gsv, gga, *_ = format_snapshot(state)
    assert hdg == "$HCHDG,350.0,,,0.0,E*2F"
    assert gsv == "$GPGSV,1,1,04,02,64,010,47,06,68,100,48,12,22,190,35,14,18,280,33*71"
    assert gga.startswith("$GPGGA,")
    assert (int(_fields(gsv)[6]) - float(_fields(hdg)[1])) % 360 == 20
    assert format_gsv(state) == gsv
    assert state == original


@pytest.mark.parametrize("heading", [0.0, 35.6, 359.99])
def test_zero_variation(state: VesselState, heading: float) -> None:
    """Match HDT even at north, without substituting course over ground."""
    state.heading = heading
    assert _fields(format_hdg(state)) == [
        "HCHDG",
        _fields(format_hdt(state))[1],
        "",
        "",
        "0.0",
        "E",
    ]


def test_missing_heading(state: VesselState) -> None:
    """Keep the sky view and position when the compass is unavailable."""
    state.heading = None
    assert [_fields(s)[0] for s in format_snapshot(state)] == [
        "GPGSV",
        "GPGGA",
        "GPRMC",
        "GPVTG",
    ]
    with pytest.raises(ValueError, match="heading"):
        format_hdg(state)


def _observations(state: VesselState) -> list[tuple[int, int, int, int]]:
    fields = _fields(format_gsv(state))
    assert fields[:4] == ["GPGSV", "1", "1", "04"]
    assert len(fields) == 20
    values = list(map(int, fields[4:]))
    return list(zip(values[::4], values[1::4], values[2::4], values[3::4], strict=True))


def test_tracks(state: VesselState) -> None:
    """Keep unique PRNs and bounded observations over a full day."""
    start = state.timestamp
    initial = _observations(state)
    ids = [row[0] for row in initial]
    assert len(set(ids)) == 4
    for minute in range(0, 1441, 5):
        state.timestamp = start + timedelta(minutes=minute)
        rows = _observations(state)
        assert [row[0] for row in rows] == ids
        for prn, elevation, azimuth, signal in rows:
            assert 1 <= prn <= 32
            assert 0 <= elevation <= 90 and 0 <= azimuth < 360
            assert 0 <= signal <= 99
    assert rows != initial


def test_continuity(state: VesselState) -> None:
    """Avoid jumps over midnight, the date line and azimuth wraparound."""
    state.timestamp -= timedelta(seconds=1)
    state.lon = 179.99999
    before = _observations(state)
    state.timestamp += timedelta(seconds=1)
    state.lon = -179.99999
    after = _observations(state)
    for old, new in zip(before, after, strict=True):
        assert old[0] == new[0]
        assert abs(old[1] - new[1]) <= 1
        assert abs((old[2] - new[2] + 180) % 360 - 180) <= 1
        assert abs(old[3] - new[3]) <= 1
    state.lat = -30
    assert _observations(state)[0][1] != after[0][1]
    state.lon = 0
    assert _observations(state)[0][2] == 0
