"""Publish generated NMEA and AIS sentences to Redis."""

from __future__ import annotations

import json
import math
from asyncio import to_thread
from collections.abc import AsyncIterable, Callable, Iterable
from time import monotonic
from typing import Protocol

from honeynet_traffic.state.models import VesselState
from honeynet_traffic.traffic_gen.encoder import (
    encode_position_report,
    encode_static_report,
)

NMEA_GENERATED_CHANNEL = "nmea:generated"
_STATIC_INTERVAL_SECONDS = 360.0


class _RedisPublisher(Protocol):
    def publish(self, channel: str, message: str) -> object: ...


def _publish_tick(
    redis_client: _RedisPublisher, snapshot: VesselState, sentences: Iterable[str]
) -> None:
    """Publish a tick's sentences in order with the same snapshot metadata."""
    metadata = {"mmsi": snapshot.mmsi, "timestamp": snapshot.timestamp.isoformat()}
    payloads = []
    for sentence in sentences:
        line = sentence.rstrip("\r\n")
        if not line.startswith(("$", "!")) or "\r" in line or "\n" in line:
            raise ValueError("each generated sentence must be a single NMEA line")
        payloads.append(json.dumps({**metadata, "sentence": line}))

    for payload in payloads:
        redis_client.publish(NMEA_GENERATED_CHANNEL, payload)


async def publish_traffic(
    redis_client: _RedisPublisher,
    snapshots: AsyncIterable[VesselState],
    *,
    format_nmea: Callable[[VesselState], Iterable[str]] | None = None,
    static_interval_seconds: float = _STATIC_INTERVAL_SECONDS,
) -> None:
    """Publish snapshots from one selected vessel at their supplied cadence.

    Pass a synchronous Redis client. Each snapshot produces a Type 1 report
    and any sentences from the formatter.
    Type 5 is due on the first snapshot and after each static interval. Redis
    failures propagate to the caller without replaying a partially sent tick.
    """
    if not math.isfinite(static_interval_seconds) or static_interval_seconds <= 0:
        raise ValueError("static interval must be finite and positive")

    static_due_at: float | None = None
    sequence_id = 0
    async for snapshot in snapshots:
        now = monotonic()
        sentences = [encode_position_report(snapshot)]
        if static_due_at is None or now >= static_due_at:
            sentences.extend(encode_static_report(snapshot, sequence_id=sequence_id))
            sequence_id = (sequence_id + 1) % 10
            static_due_at = now + static_interval_seconds
        if format_nmea is not None:
            sentences.extend(format_nmea(snapshot.model_copy()))
        await to_thread(_publish_tick, redis_client, snapshot, sentences)
