"""Turn one vessel state into the Cobham key=value status files."""

from __future__ import annotations

import math
from pathlib import Path

from honeynet_traffic.state.models import VesselState
from honeynet_traffic.state.store import RedisStateStore

_SAT_LON = -53.0
_EARTH_KM = 6378.137
_GEO_KM = 42164.0

# Same keys and order as SystemStatus.build_string().
_SYS_DEFAULTS = {
    "Safari": "",
    "ml": "ON",
    "ref": "ON(ACTIVE)",
    "txm": "OFF",
    "srd": "30",
    "lat": "29.146 N",
    "lon": "90.208 W",
    "hdg": "342.2",
    "gps": "LOCKED",
    "snm": "CUSTOM",
    "slon": "53.0",
    "ssp": "W",
    "frq": "1126.6",
    "sk": "0.0",
    "bd": "2",
    "txp": "H",
    "sptn": "SKY_SEARCH",
    "ant": "PRIMARY_REFLECTOR",
    "lnb": "XPOL",
    "agc": "1788",
    "az": "122.7",
    "el": "37.3",
    "cl": "0.0",
    "cp": "0.0",
    "lp": "42.8",
    "rel": "143.1",
    "errs": "",
    "thr": "100",
    "athr": "1551",
    "lock": "OFF",
    "lerr": "0,4,0",
    "lini": "1,4,0",
    "lpwr": "2,4,1",
    "ltar": "3,4,0",
    "ltr": "5,3,0",
    "lsr": "4,4,0",
}


def _heading(state: VesselState) -> float:
    if state.heading is not None:
        return state.heading
    if state.cog is not None:
        return state.cog
    return 0.0


def _coord(value: float, positive: str, negative: str) -> str:
    direction = positive if value >= 0 else negative
    return f"{abs(round(value, 3)):.3f} {direction}"


def _look_angles(lat: float, lon: float) -> tuple[float, float]:
    """Return azimuth and elevation toward the default satellite at 53 W."""
    lat_r = math.radians(lat)
    dlon = math.radians(_SAT_LON - lon)
    cos_g = math.cos(lat_r) * math.cos(dlon)
    horiz = math.sqrt(max(0.0, 1.0 - cos_g * cos_g))
    if horiz < 1e-12:
        return 0.0, 90.0
    elevation = math.degrees(math.atan((cos_g - _EARTH_KM / _GEO_KM) / horiz))
    azimuth = math.degrees(
        math.atan2(math.sin(dlon), -math.sin(lat_r) * math.cos(dlon))
    )
    return azimuth % 360.0, elevation


def _antenna(state: VesselState) -> dict[str, str]:
    heading = _heading(state)
    azimuth, elevation = _look_angles(state.lat, state.lon)
    relative = (azimuth - heading) % 360.0
    agc = int(min(4095, max(0, round(1600 + max(elevation, 0.0) * 20.0))))
    return {
        "hdg": f"{heading:.1f}",
        "az": f"{azimuth:.1f}",
        "el": f"{elevation:.1f}",
        "rel": f"{relative:.1f}",
        "agc": str(agc),
    }


def build_sys_status(state: VesselState) -> str:
    """Return the getSysStatus.html body for one vessel state."""
    values = dict(_SYS_DEFAULTS)
    antenna = _antenna(state)
    values["lat"] = _coord(state.lat, "N", "S")
    values["lon"] = _coord(state.lon, "E", "W")
    values["hdg"] = antenna["hdg"]
    values["az"] = antenna["az"]
    values["el"] = antenna["el"]
    values["rel"] = antenna["rel"]
    values["agc"] = antenna["agc"]
    if state.stale:
        values["ml"] = "OFF"
        values["ref"] = "OFF"
        values["gps"] = "UNLOCKED"
    return ";".join(f"{key}={values[key]}" for key in _SYS_DEFAULTS)


def build_head_bar_status(state: VesselState) -> str:
    """Return the getHeadBarStatus.html body for one vessel state."""
    antenna = _antenna(state)
    values = {
        "agc": antenna["agc"],
        "hdg": antenna["hdg"],
        "lp": "42.8",
        "slon": "53.0 W",
        "az": antenna["az"],
        "el": antenna["el"],
        "rel": antenna["rel"],
    }
    return ";".join(f"{key}={value}" for key, value in values.items())


def write_status_files(state: VesselState, output_dir: Path) -> None:
    """Rewrite both Cobham status files in output_dir."""
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "getSysStatus.html").write_text(
        build_sys_status(state), encoding="utf-8"
    )
    (output_dir / "getHeadBarStatus.html").write_text(
        build_head_bar_status(state), encoding="utf-8"
    )


def parse_selected_mmsi(raw: object) -> int | None:
    """Return a usable 9-digit MMSI, or None when the value cannot be used."""
    if raw is None:
        return None
    text = str(raw).strip()
    if not text.isdigit() or len(text) != 9:
        return None
    mmsi = int(text)
    if not 100_000_000 <= mmsi <= 999_999_999:
        return None
    return mmsi


def refresh_status_files(store: RedisStateStore, mmsi: int, output_dir: Path) -> bool:
    """Read state:<mmsi> and rewrite the status files when it exists."""
    state = store.read_state(mmsi)
    if state is None:
        return False
    write_status_files(state, output_dir)
    return True
