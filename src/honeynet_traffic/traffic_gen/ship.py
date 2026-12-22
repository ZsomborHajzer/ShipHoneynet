"""Dead reckoning and 1 Hz vessel snapshots for NMEA and AIS generation."""

from __future__ import annotations

import math
from asyncio import sleep, to_thread
from collections.abc import AsyncGenerator, Callable
from datetime import UTC, datetime
from time import monotonic
from typing import Protocol

from honeynet_traffic.state.models import VesselState, _ensure_utc
from honeynet_traffic.state.store import state_key

_EARTH_RADIUS_M = 6_371_000.0
_KNOT_TO_MPS = 1852.0 / 3600.0
_CORRECTION_MPS = 2.0
_TICK_SECONDS = 1.0

type _Position = tuple[float, float]


def _destination(position: _Position, bearing: float, distance_m: float) -> _Position:
    """Project a position along a great circle on a spherical Earth."""
    lat, lon = position
    phi = math.radians(lat)
    angle = distance_m / _EARTH_RADIUS_M
    east = math.sin(bearing) * math.sin(angle)
    north = math.cos(bearing) * math.sin(angle)
    horizontal = math.cos(phi) * math.cos(angle) - math.sin(phi) * north
    vertical = math.sin(phi) * math.cos(angle) + math.cos(phi) * north
    new_lat = math.atan2(vertical, math.hypot(horizontal, east))
    new_lon = lon + math.degrees(math.atan2(east, horizontal))
    return math.degrees(new_lat), (new_lon + 180.0) % 360.0 - 180.0


def _project(state: VesselState, now: datetime) -> _Position:
    """Extrapolate using the fix's speed and initial course over ground."""
    position = state.lat, state.lon
    elapsed = (now - state.timestamp).total_seconds()
    if elapsed <= 0.0 or not state.sog or state.cog is None:
        return position
    distance_m = state.sog * _KNOT_TO_MPS * elapsed
    return _destination(position, math.radians(state.cog), distance_m)


def _correct(
    predicted: _Position, target: _Position, max_distance_m: float
) -> _Position:
    """Move toward the projected fix by at most one tick's correction budget."""
    if predicted == target or max_distance_m <= 0.0:
        return predicted
    phi, target_phi = math.radians(predicted[0]), math.radians(target[0])
    delta_lon = math.radians((target[1] - predicted[1] + 180.0) % 360.0 - 180.0)
    projected_x = math.cos(target_phi) * math.cos(delta_lon)
    projected_z = math.sin(target_phi)
    east = math.cos(target_phi) * math.sin(delta_lon)
    north = math.cos(phi) * projected_z - math.sin(phi) * projected_x
    dot = math.sin(phi) * projected_z + math.cos(phi) * projected_x
    distance_m = _EARTH_RADIUS_M * math.atan2(math.hypot(east, north), dot)
    if distance_m <= max_distance_m:
        return target
    return _destination(predicted, math.atan2(east, north), max_distance_m)


class ShipStateModel:
    """Maintain a private, simulated track for one MMSI."""

    def __init__(self, mmsi: int) -> None:
        """Create an empty model awaiting an initial position for the MMSI."""
        state_key(mmsi)
        self._mmsi = mmsi
        self._fix: VesselState | None = None
        self._estimate: VesselState | None = None
        self._correcting = False

    def tick(
        self, now: datetime, observed: VesselState | None = None
    ) -> VesselState | None:
        """Return the snapshot at a UTC tick, or wait for the first usable fix.

        Incoming measurements keep their original timestamps. The returned state
        has the tick timestamp for downstream sentence formatters. SOG and COG
        hold their last reported values until the next fix. An unknown speed or
        course holds position between fixes. Snapshots can be mutated by callers.
        """
        now = _ensure_utc(now)
        previous_fix, previous_estimate = self._fix, self._estimate
        if previous_estimate is not None:
            now = max(now, previous_estimate.timestamp)
        if observed is not None:
            if observed.mmsi != self._mmsi:
                raise ValueError(f"expected MMSI {self._mmsi}, got {observed.mmsi}")
            if observed.timestamp <= now and (
                previous_fix is None or observed.timestamp >= previous_fix.timestamp
            ):
                self._fix = observed.model_copy()

        fix = self._fix
        if fix is None:
            return None

        target = _project(fix, now)
        position = target
        if previous_fix is not None and previous_estimate is not None:
            trajectory = previous_estimate if self._correcting else previous_fix
            elapsed = (now - previous_estimate.timestamp).total_seconds()
            position = _correct(
                _project(trajectory, now), target, _CORRECTION_MPS * elapsed
            )
        self._correcting = position != target

        snapshot = fix.model_copy(
            update={"lat": position[0], "lon": position[1], "timestamp": now}
        )
        if now != fix.timestamp or self._correcting:
            snapshot.position_source = "dead_reckoning"
        self._estimate = snapshot
        return snapshot.model_copy()


class _StateReader(Protocol):
    def read_state(self, mmsi: int) -> VesselState | None: ...


async def vessel_ticks(
    store: _StateReader,
    mmsi: int,
    *,
    interval_seconds: float = _TICK_SECONDS,
    clock: Callable[[], datetime] | None = None,
) -> AsyncGenerator[VesselState]:
    """Poll the state store and yield one snapshot per tick after seeding.

    RedisStateStore supplies read_state. A missing hash after seeding leaves the
    local prediction running. Ticks default to 1 Hz. Monotonic deadlines avoid
    accumulating processing delay, and missed intervals are skipped if late.
    """
    if not math.isfinite(interval_seconds) or interval_seconds <= 0:
        raise ValueError("tick interval must be finite and positive")
    model = ShipStateModel(mmsi)
    deadline = monotonic()
    while True:
        observed = await to_thread(store.read_state, mmsi)
        now = datetime.now(UTC) if clock is None else clock()
        snapshot = model.tick(now, observed)
        if snapshot is not None:
            yield snapshot

        deadline += interval_seconds
        remaining = deadline - monotonic()
        if remaining < 0:
            missed_ticks = math.ceil(-remaining / interval_seconds)
            deadline += missed_ticks * interval_seconds
            remaining += missed_ticks * interval_seconds
        await sleep(remaining)
