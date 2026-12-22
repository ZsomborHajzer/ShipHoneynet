"""Vessel state schema, persistence, merging, and gap handling."""

from honeynet_traffic.state.models import (
    PositionSourceKind,
    VesselDimensions,
    VesselState,
)
from honeynet_traffic.state.store import (
    AIS_RAW_CHANNEL,
    STATE_KEY_PREFIX,
    STATE_UPDATED_CHANNEL,
    RedisHashClient,
    RedisStateStore,
    state_key,
)

__all__ = [
    "AIS_RAW_CHANNEL",
    "PositionSourceKind",
    "RedisHashClient",
    "RedisStateStore",
    "STATE_KEY_PREFIX",
    "STATE_UPDATED_CHANNEL",
    "VesselDimensions",
    "VesselState",
    "state_key",
]
