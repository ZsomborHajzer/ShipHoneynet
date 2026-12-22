"""Verify the P2-1 ship model and its snapshot cadence without live AIS."""

from __future__ import annotations

import asyncio
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from itertools import pairwise

import pytest

from honeynet_traffic.state import VesselState
from honeynet_traffic.traffic_gen import ShipStateModel, ship, vessel_ticks

_START = datetime(2026, 12, 21, 12, tzinfo=UTC)
_MMSI = 244710742


def _at(seconds: float) -> datetime:
    return _START + timedelta(seconds=seconds)


def _fix(**fields: object) -> VesselState:
    return VesselState.model_validate(
        {"mmsi": _MMSI, "lat": 0.0, "lon": 0.0, "timestamp": _START} | fields
    )


@pytest.mark.parametrize(
    ("lat", "lon", "cog", "expected_lat", "expected_lon"),
    [
        (0.0, 0.0, 0.0, 0.166554361, 0.0),
        (0.0, 0.0, 90.0, 0.0, 0.166554361),
        (0.0, -179.9, 270.0, 0.0, 179.933445639),
        (60.0, 10.0, 90.0, 59.999580703, 10.333105907),
        (90.0, 0.0, 180.0, 89.833445639, 0.0),
    ],
)
def test_ten_nautical_mile_reference_tracks(
    lat: float,
    lon: float,
    cog: float,
    expected_lat: float,
    expected_lon: float,
) -> None:
    """Compare one hour at 10 kn against spherical reference coordinates."""
    model = ShipStateModel(_MMSI)
    fix = _fix(lat=lat, lon=lon, sog=10.0, cog=cog)
    result = model.tick(_at(3600), fix)
    assert result is not None
    assert (result.lat, result.lon) == pytest.approx(
        (expected_lat, expected_lon), abs=1e-8
    )
    assert (result.sog, result.cog) == (10.0, cog)
    assert result.timestamp == _at(3600)
    assert result.position_source == "dead_reckoning"


@pytest.mark.parametrize(("sog", "cog"), [(0.0, 0.0), (12.0, None), (None, 0.0)])
def test_stationary_or_incomplete_motion(sog: float | None, cog: float | None) -> None:
    """Keep the original coordinates and unknown values across a gap."""
    fix = _fix(lat=52.0, lon=4.0, sog=sog, cog=cog, position_source="user")
    model = ShipStateModel(_MMSI)
    assert model.tick(_START, fix) == fix
    snapshot = model.tick(_at(90))
    assert snapshot is not None
    assert (snapshot.lat, snapshot.lon, snapshot.sog, snapshot.cog) == (
        52.0,
        4.0,
        sog,
        cog,
    )


def test_reacquisition_limits_correction_and_converges() -> None:
    """Keep moving through a gap and approach a delayed live fix gradually."""
    model = ShipStateModel(_MMSI)
    # 3,600 seconds at 10 kn covers 0.166554361 degrees along the equator.
    degrees_per_second = 0.166554361 / 3600
    old_fix = _fix(sog=10.0, cog=90.0, stale=True, name="Test Vessel")
    before = model.tick(_at(10), old_fix)
    assert before is not None
    assert before.lon == pytest.approx(10 * degrees_per_second)
    assert before.stale

    # The report was sampled 2 s ago and is about 11 m ahead of the old track.
    new_fix = _fix(
        lon=9 * degrees_per_second + 0.0001,
        sog=10.0,
        cog=90.0,
        timestamp=_at(9),
        last_updated_at=_at(11),
        name="Test Vessel",
    )
    previous_lon = before.lon
    for second in range(11, 18):
        snapshot = model.tick(_at(second), new_fix)
        assert snapshot is not None
        correction = snapshot.lon - previous_lon - degrees_per_second
        assert -1e-10 <= correction <= 0.000018
        assert snapshot.name == "Test Vessel"
        assert not snapshot.stale
        previous_lon = snapshot.lon
    assert previous_lon == pytest.approx(17 * degrees_per_second + 0.0001)
    assert new_fix.timestamp == _at(9)
    assert new_fix.lon == pytest.approx(9 * degrees_per_second + 0.0001)


def test_reacquisition_takes_the_short_route_across_antimeridian() -> None:
    """Reconcile across the longitude discontinuity on the short arc."""
    model = ShipStateModel(_MMSI)
    model.tick(_START, _fix(lon=179.99999))
    next_fix = _fix(lon=-179.99997, timestamp=_at(1))
    snapshot = model.tick(_at(1), next_fix)
    assert snapshot is not None
    assert snapshot.lon == pytest.approx(-179.999992014, abs=1e-9)


def test_stale_metadata_refresh_and_out_of_order_fixes() -> None:
    """Accept metadata at the fix time and disregard older position reports."""
    model = ShipStateModel(_MMSI)
    assert model.tick(_START) is None
    current = _fix(sog=12.0, cog=0.0, timestamp=_at(5))
    assert model.tick(_at(4), current) is None
    assert model.tick(_at(5), current) == current
    refreshed = current.model_copy(
        update={"name": "From AIS Type 5", "stale": True, "last_updated_at": _at(7)}
    )
    result = model.tick(_at(7), refreshed)
    assert result is not None
    assert result.name == "From AIS Type 5"
    assert result.stale
    result.lat = 50.0
    refreshed.lat = 40.0

    result = model.tick(_at(8), _fix(lat=-20.0))
    assert result is not None
    assert result.name == "From AIS Type 5"
    assert 0.0 < result.lat < 0.001


def test_multiple_updates_during_reconciliation() -> None:
    """Keep making progress toward a moving track when AIS updates every tick."""
    model = ShipStateModel(_MMSI)
    model.tick(_START, _fix())
    for second in range(1, 5):
        snapshot = model.tick(_at(second), _fix(lon=0.00005, timestamp=_at(second)))
        assert snapshot is not None
    final = model.tick(_at(5))
    assert final is not None
    assert final.lon == pytest.approx(0.00005)


def test_same_tick_update_preserves_position() -> None:
    """Keep the displayed position when a fresh report arrives without elapsed time."""
    model = ShipStateModel(_MMSI)
    previous = model.tick(_at(10), _fix())
    with pytest.raises(ValueError, match="expected MMSI"):
        model.tick(_at(10), _fix(mmsi=123456789))
    fresh = _fix(lat=15.0, lon=10.0, sog=12.0, cog=180.0, timestamp=_at(10))
    result = model.tick(_at(10), fresh)
    assert previous is not None and result is not None
    assert (result.lat, result.lon) == (previous.lat, previous.lon)
    assert (result.sog, result.cog) == (12.0, 180.0)


def test_vessel_ticks_waits_for_seed_and_runs_without_new_fixes(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Poll every second, emit through a gap, and skip overdue ticks."""
    seconds = 0.0
    read_times: list[float] = []
    initial = _fix(sog=10.0, cog=90.0, timestamp=_at(1))

    class Reader:
        def __init__(self) -> None:
            self.states: Iterator[VesselState | None] = iter(
                (None, initial, initial, None, None)
            )

        def read_state(self, mmsi: int) -> VesselState | None:
            assert mmsi == _MMSI
            read_times.append(seconds)
            return next(self.states)

    async def advance(delay: float) -> None:
        nonlocal seconds
        seconds += delay

    def clock() -> datetime:
        return _at(seconds)

    async def collect() -> list[VesselState]:
        nonlocal seconds
        snapshots = []
        async for snapshot in vessel_ticks(Reader(), _MMSI, clock=clock):
            snapshots.append(snapshot)
            if len(snapshots) == 3:
                seconds += 2.4
            if len(snapshots) == 4:
                break
        return snapshots

    monkeypatch.setattr(ship, "monotonic", lambda: seconds)
    monkeypatch.setattr(ship, "sleep", advance)
    snapshots = asyncio.run(collect())
    assert read_times == [0.0, 1.0, 2.0, 3.0, 6.0]
    assert [state.timestamp for state in snapshots] == [_at(t) for t in (1, 2, 3, 6)]
    longitudes = [state.lon for state in snapshots]
    assert longitudes[0] == 0.0
    assert all(older < newer for older, newer in pairwise(longitudes))
