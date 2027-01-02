"""P3-4: VSAT feeder writes Cobham status files from a known state."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import UTC, datetime
from pathlib import Path

from honeynet_traffic.state import RedisStateStore, VesselState
from honeynet_traffic.state.store import RedisFieldKey, RedisFieldValue
from honeynet_traffic.vsat_feeder import (
    build_head_bar_status,
    build_sys_status,
    parse_selected_mmsi,
    refresh_status_files,
)
from honeynet_traffic.vsat_feeder.feeder import write_status_files

_START = datetime(2026, 12, 21, 12, tzinfo=UTC)
_MMSI = 244710742
_HEAD = "agc=1781;hdg=90.0;lp=42.8;slon=53.0 W;az=244.8;el=9.1;rel=154.8"
_SYS = (
    "Safari=;ml=ON;ref=ON(ACTIVE);txm=OFF;srd=30;lat=53.219 N;lon=6.566 E;"
    "hdg=90.0;gps=LOCKED;snm=CUSTOM;slon=53.0;ssp=W;frq=1126.6;sk=0.0;bd=2;"
    "txp=H;sptn=SKY_SEARCH;ant=PRIMARY_REFLECTOR;lnb=XPOL;agc=1781;az=244.8;"
    "el=9.1;cl=0.0;cp=0.0;lp=42.8;rel=154.8;errs=;thr=100;athr=1551;lock=OFF;"
    "lerr=0,4,0;lini=1,4,0;lpwr=2,4,1;ltar=3,4,0;ltr=5,3,0;lsr=4,4,0"
)
_SYS_JS_KEYS = (
    "ml",
    "ref",
    "txm",
    "srd",
    "lat",
    "lon",
    "hdg",
    "gps",
    "snm",
    "slon",
    "ssp",
    "frq",
    "sk",
    "bd",
    "txp",
    "sptn",
    "ant",
    "lnb",
    "agc",
    "athr",
    "thr",
    "az",
    "el",
    "cl",
    "cp",
    "lp",
    "rel",
    "lerr",
    "lini",
    "lpwr",
    "ltar",
    "ltr",
    "lsr",
    "errs",
    "lock",
)
_HEAD_JS_KEYS = ("hdg", "az", "el", "rel", "lp", "slon")


def _state(**fields: object) -> VesselState:
    payload: dict[str, object] = {
        "mmsi": _MMSI,
        "lat": 53.2194,
        "lon": 6.5665,
        "sog": 12.4,
        "cog": 87.0,
        "heading": 90.0,
        "timestamp": _START,
    }
    payload.update(fields)
    return VesselState.model_validate(payload)


def _pairs(text: str) -> dict[str, str]:
    parsed: dict[str, str] = {}
    for item in text.split(";"):
        key, value = item.split("=", 1)
        parsed[key] = value
    return parsed


class _Redis:
    def __init__(self) -> None:
        self.hashes: dict[str, dict[str, str]] = {}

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
        if key is not None and value is not None:
            bucket[key] = value
        return 1

    def hgetall(self, name: str) -> dict[str, str]:
        return dict(self.hashes.get(name, {}))

    def delete(self, *names: str) -> int:
        return 0

    def expire(self, name: str, time: int) -> bool:
        return True

    def publish(self, channel: str, message: str) -> int:
        return 0


def test_known_state_matches_status_strings() -> None:
    """A known state produces the existing Cobham key=value strings."""
    state = _state()
    assert build_head_bar_status(state) == _HEAD
    assert build_sys_status(state) == _SYS


def test_status_files_are_readable_by_cobham_scripts(tmp_path: Path) -> None:
    """The written files split into the keys the Cobham pages already read."""
    write_status_files(_state(), tmp_path)
    sys_pairs = _pairs((tmp_path / "getSysStatus.html").read_text(encoding="utf-8"))
    head_pairs = _pairs(
        (tmp_path / "getHeadBarStatus.html").read_text(encoding="utf-8")
    )
    assert sys_pairs["lat"] == "53.219 N"
    assert sys_pairs["lon"] == "6.566 E"
    assert head_pairs["hdg"] == "90.0"
    assert float(head_pairs["az"]) == 244.8
    assert float(head_pairs["el"]) == 9.1
    for key in _SYS_JS_KEYS:
        assert key in sys_pairs
    for key in _HEAD_JS_KEYS:
        assert key in head_pairs


def test_refresh_rewrites_files_from_redis(tmp_path: Path) -> None:
    """Each cycle replaces the previous files with the latest Redis state."""
    store = RedisStateStore(_Redis())
    store.write_state(_state())
    write_status_files(_state(lat=10.0, lon=10.0, heading=10.0), tmp_path)

    assert refresh_status_files(store, _MMSI, tmp_path) is True
    sys_text = (tmp_path / "getSysStatus.html").read_text(encoding="utf-8")
    head_text = (tmp_path / "getHeadBarStatus.html").read_text(encoding="utf-8")
    assert sys_text == _SYS
    assert head_text == _HEAD


def test_missing_state_leaves_existing_files(tmp_path: Path) -> None:
    """A missing Redis hash does not blank the Cobham pages."""
    path = tmp_path / "getSysStatus.html"
    path.write_text("lat=1.000 N", encoding="utf-8")
    store = RedisStateStore(_Redis())

    assert refresh_status_files(store, _MMSI, tmp_path) is False
    assert path.read_text(encoding="utf-8") == "lat=1.000 N"


def test_stale_state_unlocks_the_cobham_page() -> None:
    """A stale vessel is shown as unlocked on the Cobham status page."""
    pairs = _pairs(build_sys_status(_state(stale=True)))
    assert pairs["ml"] == "OFF"
    assert pairs["ref"] == "OFF"
    assert pairs["gps"] == "UNLOCKED"


def test_invalid_selected_mmsi_is_ignored() -> None:
    """A bad MMSI from Redis or the environment is skipped."""
    assert parse_selected_mmsi("244710742") == _MMSI
    assert parse_selected_mmsi("123") is None
    assert parse_selected_mmsi("000000000") is None
    assert parse_selected_mmsi("") is None
