"""Gap detection, staleness marking, and fallback initial position resolution."""

from __future__ import annotations

import json
import os
from collections.abc import Callable, Iterable, Mapping, Sequence
from datetime import UTC, datetime
from typing import Protocol, runtime_checkable
from urllib.error import URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from pydantic import BaseModel, ConfigDict, Field, field_validator

from honeynet_traffic.state.merge import (
    DynamicAISUpdate,
    VesselStateMerger,
    parse_ais_timestamp,
    parse_openwaters_message,
)
from honeynet_traffic.state.models import VesselState, _ensure_utc
from honeynet_traffic.state.store import RedisStateStore

DEFAULT_STALE_THRESHOLD_SECONDS = 60.0
DEFAULT_OPENWATERS_REST_URL = "https://ais.openwaters.io/v1/vessels"


def _utc_now() -> datetime:
    """Return the current UTC time."""
    return datetime.now(UTC)


def _as_optional_float(value: object) -> float | None:
    """Convert an arbitrary JSON scalar to float when numeric (excluding bool)."""
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    return None


class StalenessConfig(BaseModel):
    """Configuration controlling when a vessel state is marked stale."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    threshold_seconds: float = Field(
        default=DEFAULT_STALE_THRESHOLD_SECONDS,
        gt=0.0,
        description="Seconds without an update before state is marked stale.",
    )

    @classmethod
    def from_env(
        cls,
        env: Mapping[str, str] | None = None,
        *,
        var_name: str = "VESSEL_STALE_SECONDS",
        default: float = DEFAULT_STALE_THRESHOLD_SECONDS,
    ) -> StalenessConfig:
        """Build ``StalenessConfig`` from an environment mapping."""
        source = os.environ if env is None else env
        raw = source.get(var_name)
        if raw is None or not raw.strip():
            return cls(threshold_seconds=default)
        return cls(threshold_seconds=float(raw.strip()))


def gap_duration_seconds(state: VesselState, *, now: datetime | None = None) -> float:
    """Return non-negative elapsed seconds since ``state`` was last updated."""
    reference_now = _utc_now() if now is None else _ensure_utc(now)
    last_seen = (
        state.last_updated_at if state.last_updated_at is not None else state.timestamp
    )
    elapsed = (reference_now - last_seen).total_seconds()
    return max(0.0, elapsed)


def is_state_stale(
    state: VesselState,
    *,
    now: datetime | None = None,
    threshold_seconds: float = DEFAULT_STALE_THRESHOLD_SECONDS,
) -> bool:
    """Return True when ``state`` has not been updated for ``threshold_seconds``."""
    if threshold_seconds <= 0.0:
        raise ValueError("threshold_seconds must be greater than zero")
    return gap_duration_seconds(state, now=now) >= threshold_seconds


def mark_staleness(
    state: VesselState,
    *,
    now: datetime | None = None,
    threshold_seconds: float = DEFAULT_STALE_THRESHOLD_SECONDS,
) -> VesselState:
    """Return a ``VesselState`` whose ``stale`` flag reflects the current gap."""
    stale = is_state_stale(state, now=now, threshold_seconds=threshold_seconds)
    if state.stale == stale:
        return state
    return state.model_copy(update={"stale": stale})


class GapMonitor:
    """Evaluates AIS gaps for vessels stored in Redis and updates ``stale``."""

    def __init__(
        self,
        store: RedisStateStore,
        config: StalenessConfig | None = None,
        *,
        clock: Callable[[], datetime] | None = None,
    ) -> None:
        """Initialize the gap monitor.

        Args:
            store: Backing Redis state store.
            config: Staleness threshold configuration (defaults to 60 seconds).
            clock: Injectable UTC clock callable for deterministic testing.
        """
        self._store = store
        self._config = config if config is not None else StalenessConfig()
        self._clock = _utc_now if clock is None else clock

    @property
    def threshold_seconds(self) -> float:
        """Return the configured staleness threshold in seconds."""
        return self._config.threshold_seconds

    def check_and_update(self, mmsi: int) -> VesselState | None:
        """Read ``state:<mmsi>``, update its ``stale`` flag if needed, and return it."""
        current = self._store.read_state(mmsi)
        if current is None:
            return None
        updated = mark_staleness(
            current,
            now=self._clock(),
            threshold_seconds=self._config.threshold_seconds,
        )
        if updated.stale != current.stale:
            self._store.write_state(updated)
        return updated


class InitialPositionNotFoundError(LookupError):
    """Raised when no fallback source can resolve an initial vessel position."""


@runtime_checkable
class InitialPositionSource(Protocol):
    """Fallback source capable of resolving an initial position for an MMSI."""

    def resolve(self, mmsi: int) -> VesselState | None:
        """Attempt to resolve an initial ``VesselState`` for ``mmsi``."""
        ...


def _default_json_fetcher(
    url: str,
    headers: Mapping[str, str],
    timeout_seconds: float,
) -> Mapping[str, object] | None:
    """Fetch a JSON object over HTTP(S) using the standard library."""
    request = Request(url, headers=dict(headers))
    try:
        with urlopen(request, timeout=timeout_seconds) as response:
            status = getattr(response, "status", 200)
            if status == 404:
                return None
            raw_body = response.read().decode("utf-8")
    except URLError as exc:
        raise OSError(f"failed to fetch initial position from {url}") from exc

    decoded: object = json.loads(raw_body)
    if not isinstance(decoded, Mapping):
        raise TypeError("expected JSON object from OpenWaters REST endpoint")
    return decoded


class OpenWatersRestPositionSource:
    """Resolve a vessel's initial position via the OpenWaters REST API."""

    def __init__(
        self,
        *,
        base_url: str = DEFAULT_OPENWATERS_REST_URL,
        api_token: str | None = None,
        timeout_seconds: float = 5.0,
        fetcher: (
            Callable[[str, Mapping[str, str], float], Mapping[str, object] | None]
            | None
        ) = None,
        clock: Callable[[], datetime] | None = None,
    ) -> None:
        """Initialize the OpenWaters REST fallback source.

        Args:
            base_url: Base REST URL for vessel lookup (MMSI appended as path segment).
            api_token: Optional bearer token (never logged).
            timeout_seconds: HTTP request timeout in seconds.
            fetcher: Optional injectable HTTP JSON fetcher for offline tests.
            clock: Injectable UTC clock for fallback timestamps.
        """
        if timeout_seconds <= 0.0:
            raise ValueError("timeout_seconds must be positive")
        self._base_url = base_url.rstrip("/")
        self._api_token = api_token
        self._timeout_seconds = timeout_seconds
        self._fetcher = _default_json_fetcher if fetcher is None else fetcher
        self._clock = _utc_now if clock is None else clock

    def resolve(self, mmsi: int) -> VesselState | None:
        """Query OpenWaters REST for the last known state of ``mmsi``."""
        url = f"{self._base_url}/{quote(str(mmsi), safe='')}"
        headers: dict[str, str] = {"Accept": "application/json"}
        if self._api_token:
            headers["Authorization"] = f"Bearer {self._api_token}"

        payload = self._fetcher(url, headers, self._timeout_seconds)
        if payload is None:
            return None

        parsed = parse_openwaters_message(payload)
        if isinstance(parsed, DynamicAISUpdate):
            return VesselState(
                mmsi=parsed.mmsi,
                lat=parsed.lat,
                lon=parsed.lon,
                sog=parsed.sog,
                cog=parsed.cog,
                heading=parsed.heading,
                rot=parsed.rot,
                nav_status=parsed.nav_status,
                timestamp=parsed.timestamp,
                stale=False,
                last_updated_at=self._clock(),
                position_source="rest",
            )

        geometry = payload.get("geometry")
        if not isinstance(geometry, Mapping):
            return None

        coords = geometry.get("coordinates")
        if (
            not isinstance(coords, Sequence)
            or isinstance(coords, (str, bytes))
            or len(coords) < 2
        ):
            return None

        lon = _as_optional_float(coords[0])
        lat = _as_optional_float(coords[1])
        if lat is None or lon is None:
            return None

        raw_props = payload.get("properties")
        props: Mapping[str, object] = (
            raw_props if isinstance(raw_props, Mapping) else {}
        )

        raw_ts = props.get("timestamp") or props.get("time")
        ts = (
            parse_ais_timestamp(raw_ts)
            if isinstance(raw_ts, (str, datetime))
            else self._clock()
        )
        sog = _as_optional_float(props.get("sog"))
        if sog is not None and not (0.0 <= sog <= 102.2):
            sog = None
        cog = _as_optional_float(props.get("cog"))
        if cog is not None and not (0.0 <= cog < 360.0):
            cog = None
        heading = _as_optional_float(props.get("heading"))
        if heading is not None and not (0.0 <= heading < 360.0):
            heading = None
        raw_name = props.get("name")

        return VesselState(
            mmsi=mmsi,
            lat=lat,
            lon=lon,
            sog=sog,
            cog=cog,
            heading=heading,
            name=raw_name if isinstance(raw_name, str) else None,
            timestamp=ts,
            stale=False,
            last_updated_at=self._clock(),
            position_source="rest",
        )


class BroadBboxPositionSource:
    """Resolve an initial position by scanning messages from a broad bounding box."""

    def __init__(
        self,
        bbox_provider: Callable[[int], Iterable[Mapping[str, object]]],
        *,
        clock: Callable[[], datetime] | None = None,
    ) -> None:
        """Initialize the broad-bbox fallback source.

        Args:
            bbox_provider: Callable returning OpenWaters AIS event mappings from
                a wide bounding-box query.
            clock: Injectable UTC clock for ``last_updated_at``.
        """
        self._bbox_provider = bbox_provider
        self._clock = _utc_now if clock is None else clock

    def resolve(self, mmsi: int) -> VesselState | None:
        """Merge matching events from a broad-bbox scan into an initial state."""
        merger = VesselStateMerger()
        for event in self._bbox_provider(mmsi):
            if event.get("mmsi") != mmsi:
                raw_msg = event.get("message")
                if not isinstance(raw_msg, Mapping) or raw_msg.get("UserID") != mmsi:
                    continue
            merger.apply_openwaters_message(event, received_at=self._clock())

        resolved = merger.get_state(mmsi)
        if resolved is None:
            return None
        return resolved.model_copy(
            update={
                "position_source": "bbox",
                "stale": False,
                "last_updated_at": self._clock(),
            }
        )


class UserInitialPosition(BaseModel):
    """Operator-supplied fallback position for a vessel."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    mmsi: int = Field(ge=100_000_000, le=999_999_999)
    lat: float = Field(ge=-90.0, le=90.0)
    lon: float = Field(ge=-180.0, le=180.0)
    sog: float | None = Field(default=0.0, ge=0.0, le=102.2)
    cog: float | None = Field(default=None, ge=0.0, lt=360.0)
    heading: float | None = Field(default=None, ge=0.0, lt=360.0)
    nav_status: int | None = Field(default=None, ge=0, le=15)
    name: str | None = None
    timestamp: datetime | None = None

    @field_validator("timestamp")
    @classmethod
    def _validate_timestamp(cls, value: datetime | None) -> datetime | None:
        """Normalize optional timestamp to UTC."""
        if value is None:
            return None
        return _ensure_utc(value)


class UserInputPositionSource:
    """Resolve an initial position from explicit operator/user input."""

    def __init__(
        self,
        positions: Sequence[UserInitialPosition],
        *,
        clock: Callable[[], datetime] | None = None,
    ) -> None:
        """Store user-supplied initial positions indexed by MMSI."""
        self._by_mmsi: dict[int, UserInitialPosition] = {
            pos.mmsi: pos for pos in positions
        }
        self._clock = _utc_now if clock is None else clock

    def resolve(self, mmsi: int) -> VesselState | None:
        """Return a ``VesselState`` built from operator-supplied coordinates."""
        entry = self._by_mmsi.get(mmsi)
        if entry is None:
            return None
        now = self._clock()
        ts = entry.timestamp if entry.timestamp is not None else now
        return VesselState(
            mmsi=entry.mmsi,
            lat=entry.lat,
            lon=entry.lon,
            sog=entry.sog,
            cog=entry.cog,
            heading=entry.heading,
            nav_status=entry.nav_status,
            name=entry.name,
            timestamp=ts,
            stale=False,
            last_updated_at=now,
            position_source="user",
        )


class InitialPositionResolver:
    """Resolve a vessel's initial position across ordered fallback sources."""

    def __init__(
        self,
        sources: Sequence[InitialPositionSource],
        *,
        store: RedisStateStore | None = None,
    ) -> None:
        """Initialize the fallback resolver chain.

        Args:
            sources: Prioritized sequence of position sources (for example:
                OpenWaters REST, broad bbox, user input).
            store: Optional Redis store where resolved state is persisted.
        """
        if not sources:
            raise ValueError("at least one InitialPositionSource is required")
        self._sources = list(sources)
        self._store = store

    def resolve(self, mmsi: int, *, persist: bool = True) -> VesselState:
        """Resolve an initial ``VesselState`` using the first succeeding source.

        Transient errors raised by an earlier source (such as network or parse
        errors) are caught so later fallback sources can still succeed.
        """
        for source in self._sources:
            try:
                resolved = source.resolve(mmsi)
            except (OSError, TimeoutError, TypeError, ValueError):
                continue
            if resolved is not None:
                if self._store is not None and persist:
                    self._store.write_state(resolved)
                return resolved

        raise InitialPositionNotFoundError(
            f"unable to resolve initial position for MMSI {mmsi}"
        )
