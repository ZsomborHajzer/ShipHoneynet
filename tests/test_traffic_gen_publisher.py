"""Verify the traffic generator's Redis publication contract and cadence."""

from __future__ import annotations

import asyncio
import json
import os
from collections.abc import AsyncIterator, Iterator
from contextlib import aclosing
from datetime import UTC, datetime, timedelta
from typing import TypedDict, cast
from unittest.mock import Mock
from uuid import uuid4

import pynmea2  # type: ignore[import-untyped]
import pytest
import redis
from pyais import decode
from pyais.messages import MessageType1

from honeynet_traffic.state import RedisHashClient, RedisStateStore, VesselState
from honeynet_traffic.traffic_gen import publisher, ship, vessel_ticks
from honeynet_traffic.traffic_gen.formatters import format_snapshot
from honeynet_traffic.traffic_gen.publisher import (
    NMEA_GENERATED_CHANNEL,
    publish_traffic,
)
from honeynet_traffic.traffic_gen.runner import run_traffic

_START = datetime(2026, 12, 21, 12, tzinfo=UTC)
_MMSI = 244710742
_GGA = "$GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,*47"


class Event(TypedDict):
    """Fields delivered to a Redis subscriber."""

    mmsi: int
    timestamp: str
    sentence: str


def _fix(mmsi: int = _MMSI, *, timestamp: datetime = _START) -> VesselState:
    return VesselState(
        mmsi=mmsi, lat=48.1173, lon=11.5166667, sog=12, cog=90, timestamp=timestamp
    )


class _RecordingRedis:
    def __init__(self) -> None:
        self.payloads: list[str] = []

    def publish(self, channel: str, message: str) -> int:
        assert channel == "nmea:generated"
        self.payloads.append(message)
        return 0


def test_publisher_tracks_configured_ticks_and_continues_during_gaps(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Use one cadence for snapshots, keeping static repeats on their own interval."""
    seconds = 0.0
    observed_times: list[float] = []
    initial_fix = _fix(timestamp=_START + timedelta(seconds=0.25))
    broker = _RecordingRedis()

    class Reader:
        def read_state(self, mmsi: int) -> VesselState | None:
            assert mmsi == _MMSI
            observed_times.append(seconds)
            return initial_fix if seconds == 0.25 else None

    async def advance(delay: float) -> None:
        nonlocal seconds
        seconds += delay

    def clock() -> datetime:
        return _START + timedelta(seconds=seconds)

    async def snapshots() -> AsyncIterator[VesselState]:
        async with aclosing(
            vessel_ticks(Reader(), _MMSI, interval_seconds=0.25, clock=clock)
        ) as ticks:
            for _ in range(3):
                yield await anext(ticks)

    def formatter(snapshot: VesselState) -> list[str]:
        assert snapshot.timestamp == clock()
        return [_GGA + "\r\n"]

    monkeypatch.setattr(ship, "monotonic", lambda: seconds)
    monkeypatch.setattr(ship, "sleep", advance)
    monkeypatch.setattr(publisher, "monotonic", lambda: seconds)
    asyncio.run(
        publish_traffic(
            broker, snapshots(), format_nmea=formatter, static_interval_seconds=0.5
        )
    )

    assert observed_times == [0.0, 0.25, 0.5, 0.75]
    events = [cast(Event, json.loads(payload)) for payload in broker.payloads]
    assert len(events) == 10
    first, middle, last = events[:4], events[4:6], events[6:]
    for batch, second in zip((first, middle, last), (0.25, 0.5, 0.75), strict=True):
        timestamp = (_START + timedelta(seconds=second)).isoformat()
        assert all(event["mmsi"] == _MMSI for event in batch)
        assert all(event["timestamp"] == timestamp for event in batch)
        assert batch[-1]["sentence"] == _GGA
    assert first[1]["sentence"].startswith("!AIVDM,2,1,0,A,")
    assert first[2]["sentence"].startswith("!AIVDM,2,2,0,A,")
    assert last[1]["sentence"].startswith("!AIVDM,2,1,1,A,")
    assert last[2]["sentence"].startswith("!AIVDM,2,2,1,A,")
    before = decode(first[0]["sentence"], error_if_checksum_invalid=True)
    after = decode(last[0]["sentence"], error_if_checksum_invalid=True)
    assert isinstance(before, MessageType1) and isinstance(after, MessageType1)
    assert before.lon < after.lon
    assert after.second == 62


def test_ais_only_publisher_does_not_replay_missed_static_reports(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Keep direct publisher calls without a formatter AIS-only."""
    broker = _RecordingRedis()
    seconds = 0.0

    async def snapshots() -> AsyncIterator[VesselState]:
        nonlocal seconds
        yield _fix()
        seconds = 1081.0
        yield _fix(timestamp=_START + timedelta(seconds=seconds))

    monkeypatch.setattr(publisher, "monotonic", lambda: seconds)
    asyncio.run(publish_traffic(broker, snapshots()))
    sentences = [json.loads(payload)["sentence"] for payload in broker.payloads]
    assert len(sentences) == 6
    for offset, sequence in ((0, 0), (3, 1)):
        assert decode(sentences[offset], error_if_checksum_invalid=True).msg_type == 1
        assert sentences[offset + 1].startswith(f"!AIVDM,2,1,{sequence},A,")
        assert sentences[offset + 2].startswith(f"!AIVDM,2,2,{sequence},A,")


@pytest.mark.parametrize("interval", [0.0, -1.0, float("inf"), float("nan")])
def test_invalid_intervals_are_rejected(interval: float) -> None:
    """Reject invalid configuration before reading or publishing anything."""

    class UnusedReader:
        def read_state(self, mmsi: int) -> VesselState | None:
            pytest.fail("invalid interval must fail before reading state")

    async def run() -> None:
        async with aclosing(
            vessel_ticks(UnusedReader(), _MMSI, interval_seconds=interval)
        ) as ticks:
            with pytest.raises(ValueError, match="tick interval"):
                await anext(ticks)
        async with aclosing(vessel_ticks(UnusedReader(), _MMSI)) as snapshots:
            with pytest.raises(ValueError, match="static interval"):
                await publish_traffic(
                    _RecordingRedis(), snapshots, static_interval_seconds=interval
                )

    asyncio.run(run())


def test_invalid_formatter_output_is_rejected_before_publication() -> None:
    """Keep accidental multi-line formatter output out of the channel."""
    broker = _RecordingRedis()

    async def snapshots() -> AsyncIterator[VesselState]:
        yield _fix()

    with pytest.raises(ValueError, match="single NMEA line"):
        asyncio.run(
            publish_traffic(
                broker, snapshots(), format_nmea=lambda _: [f"{_GGA}\n{_GGA}"]
            )
        )
    assert broker.payloads == []


def _check_tick(
    events: list[Event], tick: VesselState, *, static: bool, turn: float | None = None
) -> None:
    """Decode both protocols independently and compare with the UTC snapshot."""
    for event in events:
        assert set(event) == {"mmsi", "timestamp", "sentence"}
        assert event["mmsi"] == tick.mmsi
        assert event["timestamp"] == tick.timestamp.isoformat()
        assert event["sentence"].count("*") == 1
        assert not {"\r", "\n"}.intersection(event["sentence"])
    lines = [event["sentence"] for event in events]
    ais = decode(lines[0], error_if_checksum_invalid=True)
    assert isinstance(ais, MessageType1) and ais.mmsi == tick.mmsi
    expected_second = (
        62 if tick.position_source == "dead_reckoning" else tick.timestamp.second
    )
    assert ais.second == expected_second
    if static:
        report = decode(*lines[1:3], error_if_checksum_invalid=True)
        assert (report.msg_type, report.mmsi) == (5, tick.mmsi)
    nmea = [pynmea2.parse(line, check=True) for line in lines[3 if static else 1 :]]
    expected = ["GSV", "GGA", "RMC", "VTG"]
    if tick.heading is not None:
        expected = ["HDG", *expected, "HDT"]
    if turn is not None:
        expected.append("ROT")
    assert [msg.sentence_type for msg in nmea] == expected
    messages = {msg.sentence_type: msg for msg in nmea}
    rmc = messages["RMC"]
    assert rmc.datetime == tick.timestamp.replace(microsecond=0)
    for position in (rmc, messages["GGA"]):
        assert position.latitude == pytest.approx(tick.lat, abs=1e-6)
        assert position.longitude == pytest.approx(tick.lon, abs=1e-6)
        assert position.latitude == pytest.approx(ais.lat, abs=3e-6)
        assert position.longitude == pytest.approx(ais.lon, abs=3e-6)
    assert rmc.spd_over_grnd == ais.speed == pytest.approx(tick.sog, abs=0.05)
    assert rmc.true_course == ais.course == pytest.approx(tick.cog, abs=0.05)
    if turn is not None:
        assert float(messages["ROT"].rate_of_turn) == turn


@pytest.mark.parametrize(
    ("heading", "rot", "turn", "batch_size"),
    [
        (85, -10, -4.46, 10),
        (85, 10, 4.46, 10),
        (None, None, None, 7),
        (0, 127, None, 9),
    ],
)
def test_run_traffic(
    monkeypatch: pytest.MonkeyPatch,
    heading: int | None,
    rot: int | None,
    turn: float | None,
    batch_size: int,
) -> None:
    """Exercise the actual runner through a live fix, a gap and cancellation."""
    fix = _fix()
    fix.heading, fix.rot = heading, rot
    fix.sog, fix.cog = 12.46, 90.24
    broker = _RecordingRedis()
    client = Mock(spec=RedisHashClient)
    client.hgetall.side_effect = [fix.to_redis_mapping(), {}]
    client.publish.side_effect = broker.publish
    seconds = 0.0

    async def advance(delay: float) -> None:
        nonlocal seconds
        assert delay == 0.25
        seconds += delay
        if seconds == 0.5:
            raise asyncio.CancelledError

    clock = Mock()
    clock.now.side_effect = lambda tz: _START + timedelta(seconds=seconds)
    monkeypatch.setattr(ship, "datetime", clock)
    monkeypatch.setattr(ship, "monotonic", lambda: seconds)
    monkeypatch.setattr(ship, "sleep", advance)
    monkeypatch.setattr(publisher, "monotonic", lambda: seconds)
    with pytest.raises(asyncio.CancelledError):
        asyncio.run(
            run_traffic(
                client, _MMSI, interval_seconds=0.25, static_interval_seconds=0.25
            )
        )
    client.hgetall.assert_called_with(f"state:{_MMSI}")
    events = [cast(Event, json.loads(payload)) for payload in broker.payloads]
    assert len(events) == 2 * batch_size
    model = ship.ShipStateModel(_MMSI)
    for index in range(2):
        tick = model.tick(
            _START + timedelta(seconds=index * 0.25), fix if not index else None
        )
        assert tick is not None
        start = index * batch_size
        _check_tick(events[start : start + batch_size], tick, static=True, turn=turn)


@pytest.fixture
def redis_client() -> Iterator[redis.Redis]:
    """Connect to a real Redis instance dedicated to integration tests."""
    url = os.environ.get("TRAFFIC_TEST_REDIS_URL")
    if not url:
        pytest.skip("set TRAFFIC_TEST_REDIS_URL to an isolated Redis test instance")
    with redis.Redis.from_url(url, decode_responses=True, socket_timeout=5) as client:
        client.ping()
        yield client


def test_publisher_delivers_to_real_redis(redis_client: redis.Redis) -> None:
    """Subscribe before publishing and decode the messages Redis delivers."""
    mmsi = 100_000_000 + uuid4().int % 900_000_000
    store = RedisStateStore(redis_client)
    store.write_state(_fix(mmsi, timestamp=datetime.now(UTC) - timedelta(seconds=1)))
    ticks_sent: list[VesselState] = []

    async def snapshots() -> AsyncIterator[VesselState]:
        async with aclosing(vessel_ticks(store, mmsi, interval_seconds=0.05)) as ticks:
            for _ in range(2):
                tick = await anext(ticks)
                ticks_sent.append(tick)
                yield tick

    try:
        with redis_client.pubsub() as subscriber:
            subscriber.subscribe(NMEA_GENERATED_CHANNEL)
            acknowledgement = subscriber.get_message(timeout=5)
            assert acknowledgement is not None
            assert acknowledgement["type"] == "subscribe"
            assert acknowledgement["channel"] == "nmea:generated"
            asyncio.run(
                publish_traffic(redis_client, snapshots(), format_nmea=format_snapshot)
            )
            events = []
            # Two Type 1 reports, one pair of Type 5 fragments, four NMEA per tick.
            for _ in range(12):
                message = subscriber.get_message(timeout=5)
                assert message is not None
                assert message["type"] == "message"
                assert message["channel"] == "nmea:generated"
                events.append(cast(Event, json.loads(message["data"])))
            assert subscriber.get_message(timeout=0.05) is None
    finally:
        store.delete_state(mmsi)

    assert ticks_sent[0].timestamp < ticks_sent[1].timestamp
    _check_tick(events[:7], ticks_sent[0], static=True)
    _check_tick(events[7:], ticks_sent[1], static=False)
