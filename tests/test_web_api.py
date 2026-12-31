"""P4-4: control panel commands, status, and invalid MMSI handling."""

from __future__ import annotations

import os
from collections.abc import Iterator, Mapping
from datetime import UTC, datetime

import pytest
import redis
from fastapi.testclient import TestClient

from honeynet_traffic.state import RedisStateStore, VesselState
from honeynet_traffic.state.store import RedisFieldKey, RedisFieldValue
from honeynet_traffic.web_api import create_app

_START = datetime(2026, 12, 21, 12, tzinfo=UTC)
_MMSI = 244710742


class _Redis:
    def __init__(self) -> None:
        self.hashes: dict[str, dict[str, str]] = {}
        self.values: dict[str, str] = {}
        self.streams: dict[str, list[dict[str, str]]] = {}

    def hset(
        self,
        name: str,
        key: str | None = None,
        value: str | None = None,
        mapping: Mapping[RedisFieldKey, RedisFieldValue] | None = None,
    ) -> int:
        bucket = self.hashes.setdefault(name, {})
        if mapping is not None:
            for field, field_value in mapping.items():
                bucket[str(field)] = str(field_value)
        return 1

    def hgetall(self, name: str) -> dict[str, str]:
        return dict(self.hashes.get(name, {}))

    def delete(self, *names: str) -> int:
        return 0

    def expire(self, name: str, time: int) -> bool:
        return True

    def publish(self, channel: str, message: str) -> int:
        return 0

    def get(self, name: str) -> str | None:
        return self.values.get(name)

    def set(self, name: str, value: str) -> bool:
        self.values[name] = value
        return True

    def xadd(self, name: str, fields: dict[str, str]) -> str:
        self.streams.setdefault(name, []).append(dict(fields))
        return "1-0"


def _client() -> tuple[TestClient, _Redis]:
    redis = _Redis()
    return TestClient(create_app(redis)), redis


def _seed(redis: _Redis) -> None:
    RedisStateStore(redis).write_state(
        VesselState(
            mmsi=_MMSI,
            lat=53.2194,
            lon=6.5665,
            sog=12.4,
            cog=87.0,
            heading=90.0,
            timestamp=_START,
            name="TEST SHIP",
        )
    )


def test_page_has_mmsi_submit_start_and_stop() -> None:
    """The operator page contains the MMSI box and the start and stop buttons."""
    client, _ = _client()
    page = client.get("/").text
    assert "MMSI" in page
    assert "Submit" in page
    assert "Start" in page
    assert "Stop" in page


def test_submit_publishes_set_mmsi() -> None:
    """Submit stores the MMSI and publishes it on the commands stream."""
    client, redis = _client()
    response = client.post("/api/mmsi", json={"mmsi": str(_MMSI)})
    assert response.status_code == 200
    assert redis.values["control:mmsi"] == str(_MMSI)
    command = redis.streams["commands"][0]
    assert command["action"] == "set_mmsi"
    assert command["mmsi"] == str(_MMSI)
    assert command["issued_at"]


def test_start_and_stop_publish_commands() -> None:
    """Start and stop publish commands and do not talk to Docker."""
    client, redis = _client()
    client.post("/api/mmsi", json={"mmsi": str(_MMSI)})
    assert client.post("/api/start").status_code == 200
    assert client.post("/api/stop").status_code == 200
    commands = redis.streams["commands"]
    assert [item["action"] for item in commands] == ["set_mmsi", "start", "stop"]
    assert commands[1]["mmsi"] == str(_MMSI)
    assert commands[2]["mmsi"] == str(_MMSI)
    assert commands[1]["issued_at"]
    assert commands[2]["issued_at"]


def test_status_reads_state_from_redis() -> None:
    """The status endpoint returns the selected vessel from Redis."""
    client, redis = _client()
    _seed(redis)
    client.post("/api/mmsi", json={"mmsi": str(_MMSI)})
    client.post("/api/start")
    body = client.get("/api/status").json()
    assert body["mmsi"] == str(_MMSI)
    assert body["running"] is True
    assert body["position"]["lat"] == 53.2194
    assert body["navigation"]["heading"] == 90.0
    assert body["navigation"]["name"] == "TEST SHIP"
    assert body["network_status"] == "Receiving vessel state"


def test_invalid_mmsi_returns_error() -> None:
    """An invalid MMSI is rejected and nothing is published."""
    client, redis = _client()
    response = client.post("/api/mmsi", json={"mmsi": "123"})
    assert response.status_code == 400
    assert response.json()["detail"] == "MMSI must be exactly 9 digits."
    assert "commands" not in redis.streams


@pytest.fixture
def redis_client() -> Iterator[redis.Redis]:
    """Connect to a real Redis instance dedicated to integration tests."""
    url = os.environ.get("TRAFFIC_TEST_REDIS_URL")
    if not url:
        pytest.skip("set TRAFFIC_TEST_REDIS_URL to an isolated Redis test instance")
    with redis.Redis.from_url(url, decode_responses=True, socket_timeout=5) as client:
        client.ping()
        yield client


def test_web_api_against_real_redis(redis_client: redis.Redis) -> None:
    """Submit, start, status, and stop against a real Redis instance."""
    RedisStateStore(redis_client).write_state(
        VesselState(
            mmsi=_MMSI,
            lat=53.2194,
            lon=6.5665,
            sog=12.4,
            cog=87.0,
            heading=90.0,
            timestamp=_START,
            name="TEST SHIP",
        )
    )
    client = TestClient(create_app(redis_client))
    try:
        assert client.post("/api/mmsi", json={"mmsi": str(_MMSI)}).status_code == 200
        assert client.post("/api/start").status_code == 200
        body = client.get("/api/status").json()
        assert body["position"]["lat"] == 53.2194
        assert body["running"] is True
        entries = redis_client.xrange("commands")
        assert isinstance(entries, list) and entries
        last = entries[-1][1]
        assert isinstance(last, dict)
        assert last["action"] == "start"
        assert last["mmsi"] == str(_MMSI)
        assert client.post("/api/stop").status_code == 200
    finally:
        redis_client.delete(
            "commands", "control:mmsi", "control:running", f"state:{_MMSI}"
        )
