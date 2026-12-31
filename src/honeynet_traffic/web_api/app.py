"""FastAPI control panel. Commands go to Redis, not to Docker."""

from __future__ import annotations

import os
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

from honeynet_traffic.state.store import RedisStateStore

_STATIC = Path(__file__).resolve().parent / "static"
_COMMANDS = "commands"
_MMSI_KEY = "control:mmsi"
_RUNNING_KEY = "control:running"


class MmsiBody(BaseModel):
    """MMSI submitted from the control panel."""

    mmsi: str


def parse_mmsi(raw: str) -> int:
    """Return a 9-digit MMSI or raise ValueError with a clear message."""
    text = raw.strip()
    if not text:
        raise ValueError("Enter an MMSI.")
    if not text.isdigit() or len(text) != 9:
        raise ValueError("MMSI must be exactly 9 digits.")
    mmsi = int(text)
    if not 100_000_000 <= mmsi <= 999_999_999:
        raise ValueError("MMSI must be exactly 9 digits.")
    return mmsi


def _publish(client: Any, action: str, mmsi: int | None) -> None:
    client.xadd(
        _COMMANDS,
        {
            "action": action,
            "mmsi": "" if mmsi is None else str(mmsi),
            "issued_at": datetime.now(UTC).isoformat(),
        },
    )


def create_app(client: Any | None = None) -> FastAPI:
    """Build the control panel. Pass a Redis client in tests."""
    if client is None:
        import redis

        url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
        client = redis.Redis.from_url(url, decode_responses=True)

    store = RedisStateStore(client)
    app = FastAPI(title="ShipHoneynet control panel")

    def current_mmsi() -> int | None:
        raw = client.get(_MMSI_KEY)
        if not raw:
            return None
        return int(raw)

    @app.get("/")
    def index() -> FileResponse:
        """Serve the operator page."""
        return FileResponse(_STATIC / "index.html")

    @app.post("/api/mmsi")
    def submit_mmsi(body: MmsiBody) -> dict[str, str]:
        """Store the MMSI and publish set_mmsi on the commands stream."""
        try:
            mmsi = parse_mmsi(body.mmsi)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        client.set(_MMSI_KEY, str(mmsi))
        _publish(client, "set_mmsi", mmsi)
        return {"mmsi": str(mmsi)}

    @app.post("/api/start")
    def start() -> dict[str, str]:
        """Publish start for the selected MMSI."""
        mmsi = current_mmsi()
        if mmsi is None:
            raise HTTPException(
                status_code=400,
                detail="Submit an MMSI before starting the simulation.",
            )
        client.set(_RUNNING_KEY, "true")
        _publish(client, "start", mmsi)
        return {"status": "started", "mmsi": str(mmsi)}

    @app.post("/api/stop")
    def stop() -> dict[str, str]:
        """Publish stop. This does not start or stop containers."""
        mmsi = current_mmsi()
        client.set(_RUNNING_KEY, "false")
        _publish(client, "stop", mmsi)
        return {"status": "stopped"}

    @app.get("/api/status")
    def status() -> dict[str, object]:
        """Return the selected vessel state and whether the simulation runs."""
        mmsi = current_mmsi()
        running = client.get(_RUNNING_KEY) == "true"
        state = store.read_state(mmsi) if mmsi is not None else None
        if state is None:
            network = "Waiting for vessel state" if running else "Simulation stopped"
            return {
                "mmsi": None if mmsi is None else str(mmsi),
                "running": running,
                "network_status": network,
                "position": None,
                "navigation": None,
            }
        network = "Vessel state is stale" if state.stale else "Receiving vessel state"
        if not running:
            network = "Simulation stopped"
        return {
            "mmsi": str(state.mmsi),
            "running": running,
            "network_status": network,
            "position": {
                "lat": state.lat,
                "lon": state.lon,
                "timestamp": state.timestamp.isoformat(),
            },
            "navigation": {
                "name": state.name,
                "heading": state.heading,
                "sog": state.sog,
                "cog": state.cog,
                "destination": state.destination,
            },
        }

    return app
