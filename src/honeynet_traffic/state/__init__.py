"""Vessel state schema, persistence, merging, and gap handling."""

from honeynet_traffic.state.merge import (
    DynamicAISUpdate,
    StaticAISUpdate,
    VesselStateMerger,
    merge_dynamic_update,
    merge_static_update,
    parse_ais_timestamp,
    parse_openwaters_message,
)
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
    "DynamicAISUpdate",
    "PositionSourceKind",
    "RedisHashClient",
    "RedisStateStore",
    "STATE_KEY_PREFIX",
    "STATE_UPDATED_CHANNEL",
    "StaticAISUpdate",
    "VesselDimensions",
    "VesselState",
    "VesselStateMerger",
    "merge_dynamic_update",
    "merge_static_update",
    "parse_ais_timestamp",
    "parse_openwaters_message",
    "state_key",
]
