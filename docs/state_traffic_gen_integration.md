# Vessel State and `traffic-gen` Integration Note (P1-6)

This note describes the Redis state contract between the **state store** (`honeynet_traffic.state`) and **`traffic-gen`** (dead reckoning and 1 Hz NMEA/AIS emission).

## 1. Shared Redis Key

- **Key:** `state:<mmsi>` (Redis Hash), written by `RedisStateStore.write_state()` and read by `RedisStateStore.read_state(mmsi)`.
- **Clock:** All timestamps (`timestamp`, `last_updated_at`) are ISO-8601 UTC strings (`+00:00`), aligned with the single UTC clock (`datetime.now(timezone.utc)`).

## 2. Staleness Flag and Dead Reckoning Handoff

| Field | Type in `VesselState` | Meaning for `traffic-gen` |
| --- | --- | --- |
| `stale` | `bool` (`"true"` / `"false"` in Redis) | Set to `True` by `GapMonitor` once `now - (last_updated_at or timestamp) >= threshold_seconds` (configurable via `StalenessConfig` / `VESSEL_STALE_SECONDS`, default `60.0` s). |
| `timestamp` | `datetime` (UTC) | Timestamp of the last received position fix. Use `now - timestamp` to compute elapsed time for dead reckoning. |
| `last_updated_at` | `datetime \| None` (UTC) | Timestamp of the last state refresh. Used by `GapMonitor` to measure AIS gap duration. |
| `position_source` | `"ais" \| "rest" \| "bbox" \| "user" \| "dead_reckoning"` | Indicates whether the current fix came from live AIS or an initial-position fallback (`rest`, `bbox`, `user`). |

### Recommended 1 Hz Tick Behaviour in `traffic-gen`

1. Read `state = store.read_state(mmsi)` on each 1 Hz tick (or subscribe to `state:updated`).
2. When `state` is `None`, wait until `InitialPositionResolver` (or live `ais-ingest`) seeds `state:<mmsi>`.
3. When `state.stale` is `False`, anchor the local ship model to `(state.lat, state.lon, state.sog, state.cog, state.heading, state.rot)` and interpolate smoothly between ticks.
4. When `state.stale` becomes `True`, keep advancing the local ship model via dead reckoning from the last known fix (using `sog`, `cog`, and `heading`) so the 1 Hz NMEA stream continues uninterrupted.
5. When a fresh live AIS dynamic message arrives, `VesselStateMerger` clears `stale = False` while preserving static fields (`name`, `imo`, `callsign`, `dimensions`, etc.), allowing `traffic-gen` to blend back onto the live track without losing vessel identity.
