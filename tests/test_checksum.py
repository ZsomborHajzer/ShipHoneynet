"""Verify NMEA checksum generation against fixed vectors and an independent parser."""

from datetime import UTC, datetime

import pynmea2  # type: ignore[import-untyped]
import pytest

from honeynet_traffic.state.models import VesselState
from honeynet_traffic.traffic_gen.checksum import nmea_sentence
from honeynet_traffic.traffic_gen.formatters import format_snapshot


@pytest.mark.parametrize(
    "reference",
    [
        "$GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,*47",
        "$GPHDT,85.1,T*09",
    ],
)
def test_known_checksums(reference: str) -> None:
    """Reproduce the documented GGA example and a zero-padded heading checksum."""
    body = reference[1:-3]
    sentence = nmea_sentence(body)
    assert sentence == reference
    assert str(pynmea2.parse(sentence, check=True)) == reference
    assert nmea_sentence(body) == sentence


def test_snapshot_round_trip() -> None:
    """Verify every formatter's checksum, talker, sentence type and data fields."""
    state = VesselState(
        mmsi=244710742,
        timestamp=datetime(2026, 12, 21, 12, 35, 19, tzinfo=UTC),
        lat=48.1173,
        lon=11.516667,
        sog=22.4,
        cog=84.4,
        heading=85.1,
        rot=-10,
    )
    sentences = format_snapshot(state, depth_m=18.3)
    expected = {
        "HCHDG",
        "GPGSV",
        "GPGGA",
        "GPRMC",
        "GPVTG",
        "GPHDT",
        "GPROT",
        "SDDPT",
        "SDDBT",
    }
    assert len(sentences) == len(expected)
    assert {line[1:6] for line in sentences} == expected
    for line in sentences:
        decoded = pynmea2.parse(line, check=True)
        assert decoded.talker + decoded.sentence_type == line[1:6]
        assert decoded.data == line[7:-3].split(",")
        assert str(decoded) == line


@pytest.mark.parametrize(
    "invalid",
    [
        "$GPHDT,85.2,T*09",
        "$GPHDT,85.1,T*08",
        "$GPHDT,85.1,T",
    ],
    ids=["altered-body", "altered-checksum", "missing-checksum"],
)
def test_reject_invalid_checksum(invalid: str) -> None:
    """Require the decoder to reject corrupt or missing checksums."""
    with pytest.raises(pynmea2.ChecksumError):
        pynmea2.parse(invalid, check=True)


def test_ascii_only() -> None:
    """Reject non-ASCII characters before calculating the XOR."""
    with pytest.raises(UnicodeEncodeError):
        nmea_sentence("GPHDT,85.1°,T")


def test_sentence_length_limit() -> None:
    """Reserve two of the 82 wire bytes for transport framing."""
    body = "A" * 76
    assert len(nmea_sentence(body) + "\r\n") == 82
    with pytest.raises(ValueError, match="82 bytes"):
        nmea_sentence(body + "A")
