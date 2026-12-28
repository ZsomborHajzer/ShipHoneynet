"""Verify the traffic generator's Redis publication contract and cadence."""

from __future__ import annotations

import asyncio
import json
import os
from collections.abc import AsyncIterator, Iterator
from contextlib import aclosing
from datetime import UTC, datetime, timedelta
from typing import TypedDict, cast
from uuid import uuid4

import pytest
import redis
from pyais import decode
from pyais.messages import MessageType1

from honeynet_traffic.state import RedisStateStore, VesselState
from honeynet_traffic.traffic_gen import publisher, ship, vessel_ticks
from honeynet_traffic.traffic_gen.publisher import (
    NMEA_GENERATED_CHANNEL,
    publish_traffic,
)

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
    """Keep emitting AIS before the NMEA formatters are available."""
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

    async def snapshots() -> AsyncIterator[VesselState]:
        async with aclosing(vessel_ticks(store, mmsi, interval_seconds=0.05)) as ticks:
            for _ in range(2):
                yield await anext(ticks)

    try:
        with redis_client.pubsub() as subscriber:
            subscriber.subscribe(NMEA_GENERATED_CHANNEL)
            acknowledgement = subscriber.get_message(timeout=5)
            assert acknowledgement is not None
            assert acknowledgement["type"] == "subscribe"
            assert acknowledgement["channel"] == "nmea:generated"
            asyncio.run(
                publish_traffic(redis_client, snapshots(), format_nmea=lambda _: [_GGA])
            )
            events = []
            for _ in range(6):
                message = subscriber.get_message(timeout=5)
                assert message is not None
                assert message["type"] == "message"
                assert message["channel"] == "nmea:generated"
                events.append(cast(Event, json.loads(message["data"])))
            assert subscriber.get_message(timeout=0.05) is None
    finally:
        store.delete_state(mmsi)

    assert all(set(event) == {"mmsi", "timestamp", "sentence"} for event in events)
    assert all(event["mmsi"] == mmsi for event in events)
    first_tick = events[0]["timestamp"]
    second_tick = events[4]["timestamp"]
    assert [event["timestamp"] for event in events] == [first_tick] * 4 + [
        second_tick
    ] * 2
    earlier = datetime.fromisoformat(first_tick)
    later = datetime.fromisoformat(second_tick)
    assert earlier.utcoffset() == later.utcoffset() == timedelta(0)
    assert later > earlier
    first, static_first, static_second, nmea_first, second, nmea_second = [
        event["sentence"] for event in events
    ]
    assert decode(first, error_if_checksum_invalid=True).msg_type == 1
    assert decode(second, error_if_checksum_invalid=True).msg_type == 1
    static = decode(static_first, static_second, error_if_checksum_invalid=True)
    assert (static.msg_type, static.mmsi) == (5, mmsi)
    assert nmea_first == nmea_second == _GGA
