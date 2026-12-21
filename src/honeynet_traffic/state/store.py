"""Redis state store and pub/sub helpers for canonical vessel state."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Protocol, runtime_checkable

import redis

from honeynet_traffic.state.models import VesselState

STATE_KEY_PREFIX = "state"
AIS_RAW_CHANNEL = "ais:raw"
STATE_UPDATED_CHANNEL = "state:updated"

type RedisFieldKey = bytes | bytearray | memoryview[int] | str | int | float
type RedisFieldValue = bytes | bytearray | memoryview[int] | str | int | float


def state_key(mmsi: int) -> str:
    """Return the Redis hash key ``state:<mmsi>`` for a vessel MMSI."""
    if not 100_000_000 <= mmsi <= 999_999_999:
        raise ValueError(f"MMSI must be a 9-digit integer, got {mmsi}")
    return f"{STATE_KEY_PREFIX}:{mmsi}"


@runtime_checkable
class RedisHashClient(Protocol):
    """Minimal synchronous Redis interface required by ``RedisStateStore``."""

    def hset(
        self,
        name: str,
        key: str | None = None,
        value: str | None = None,
        mapping: Mapping[RedisFieldKey, RedisFieldValue] | None = None,
    ) -> object:
        """Write hash fields under ``name``."""
        ...

    def hgetall(self, name: str) -> object:
        """Return all fields and values stored in hash ``name``."""
        ...

    def delete(self, *names: str) -> object:
        """Delete one or more keys."""
        ...

    def expire(self, name: str, time: int) -> object:
        """Set a time-to-live in seconds on ``name``."""
        ...

    def publish(self, channel: str, message: str) -> object:
        """Publish a message to a Redis pub/sub channel."""
        ...


class RedisStateStore:
    """Read and write ``VesselState`` records in Redis ``state:<mmsi>`` hashes."""

    def __init__(
        self,
        client: RedisHashClient,
        *,
        ttl_seconds: int | None = None,
        publish_updates: bool = False,
    ) -> None:
        """Initialize the state store with a Redis client.

        Args:
            client: Redis client implementing ``RedisHashClient``.
            ttl_seconds: Optional expiration time (in seconds) applied on writes.
            publish_updates: When True, publish JSON snapshots to ``state:updated``.
        """
        if ttl_seconds is not None and ttl_seconds <= 0:
            raise ValueError("ttl_seconds must be a positive integer")
        self._client = client
        self._ttl_seconds = ttl_seconds
        self._publish_updates = publish_updates

    @classmethod
    def from_url(
        cls,
        url: str,
        *,
        ttl_seconds: int | None = None,
        publish_updates: bool = False,
    ) -> RedisStateStore:
        """Construct a ``RedisStateStore`` connected via a Redis URL."""
        client = redis.Redis.from_url(url, decode_responses=True)
        return cls(
            client,
            ttl_seconds=ttl_seconds,
            publish_updates=publish_updates,
        )

    def write_state(self, state: VesselState) -> str:
        """Validate and persist ``state`` into Redis hash ``state:<mmsi>``.

        Args:
            state: Canonical vessel state to persist.

        Returns:
            The Redis key written (``state:<mmsi>``).
        """
        validated = VesselState.model_validate(state)
        key = state_key(validated.mmsi)
        mapping: dict[RedisFieldKey, RedisFieldValue] = {
            k: v for k, v in validated.to_redis_mapping().items()
        }
        self._client.hset(key, mapping=mapping)
        if self._ttl_seconds is not None:
            self._client.expire(key, self._ttl_seconds)
        if self._publish_updates:
            self._client.publish(STATE_UPDATED_CHANNEL, validated.model_dump_json())
        return key

    def read_state(self, mmsi: int) -> VesselState | None:
        """Read and validate the ``VesselState`` stored at ``state:<mmsi>``.

        Args:
            mmsi: 9-digit vessel MMSI.

        Returns:
            The validated ``VesselState``, or ``None`` if no hash exists.
        """
        key = state_key(mmsi)
        raw = self._client.hgetall(key)
        if not isinstance(raw, Mapping) or not raw:
            return None
        return VesselState.from_redis_mapping(raw)

    def delete_state(self, mmsi: int) -> bool:
        """Delete the Redis hash ``state:<mmsi>`` if it exists.

        Args:
            mmsi: 9-digit vessel MMSI.

        Returns:
            True if a key was removed, False otherwise.
        """
        removed = self._client.delete(state_key(mmsi))
        return isinstance(removed, int) and removed > 0

    def publish_raw_ais(self, raw_payload: str) -> int:
        """Publish a raw AIS JSON payload to the ``ais:raw`` Redis channel.

        Args:
            raw_payload: Raw JSON string received from the AIS stream.

        Returns:
            Number of subscribers that received the message.
        """
        delivered = self._client.publish(AIS_RAW_CHANNEL, raw_payload)
        return int(delivered) if isinstance(delivered, int) else 0
