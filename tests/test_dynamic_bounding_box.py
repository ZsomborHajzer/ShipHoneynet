"""Unit tests for vessel-centered AIS subscription bounding boxes."""

import importlib.util
import json
import types
from pathlib import Path
from typing import Any

import pytest


def load_bbox_module() -> types.ModuleType:
    """Load the bounding-box module directly from the receiver source tree."""
    source_path = (
        Path(__file__).resolve().parents[1]
        / "vdr"
        / "vdr_receiver"
        / "src"
        / "DynamicBoundingBox.py"
    )
    spec = importlib.util.spec_from_file_location(
        "DynamicBoundingBox_under_test", source_path
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.fixture
def bbox_test_data() -> tuple[Any, dict[str, Any]]:
    """Provide the bounding-box class and a recorded position report."""
    fixture_path = Path(__file__).parent / "fixtures" / "position_report_sample.json"
    with fixture_path.open(encoding="utf-8") as fixture_file:
        samples = json.load(fixture_file)
    position_report = next(
        sample for sample in samples if sample["msg_type"] == "PositionReport"
    )
    return load_bbox_module().DynamicBoundingBox, position_report


def test_bbox_uses_full_quota_and_recenters_on_each_fresh_position(
    bbox_test_data: tuple[Any, dict[str, Any]],
) -> None:
    """Verify fresh fixes recenter a bounding box that uses the full quota."""
    BoundingBox, position_report = bbox_test_data
    bbox = BoundingBox()
    latitude = position_report["lat"]
    longitude = position_report["lon"]

    initial_bounds = bbox.bbox
    assert initial_bounds is None
    bbox.update_position(latitude, longitude)
    first_bounds = bbox.bbox
    assert (first_bounds[0] + first_bounds[2]) / 2 == pytest.approx(latitude)
    assert (first_bounds[1] + first_bounds[3]) / 2 == pytest.approx(longitude)
    assert bbox.area_square_degrees == 400.0

    new_latitude, new_longitude = 54.0, 6.0
    bbox.update_position(new_latitude, new_longitude)
    recentered_bounds = bbox.bbox
    assert (recentered_bounds[0] + recentered_bounds[2]) / 2 == pytest.approx(
        new_latitude
    )
    assert (recentered_bounds[1] + recentered_bounds[3]) / 2 == pytest.approx(
        new_longitude
    )
    assert bbox.area_square_degrees == 400.0


def test_bbox_preserves_full_quota_at_geographic_edges(
    bbox_test_data: tuple[Any, dict[str, Any]],
) -> None:
    """Verify the full quota is retained when the vessel is at map boundaries."""
    BoundingBox, _ = bbox_test_data
    bbox = BoundingBox()
    bbox.update_position(90.0, 180.0)

    assert bbox.bbox == [70.0, 160.0, 90.0, 180.0]
    assert bbox.area_square_degrees == 400.0


def test_bbox_uses_the_configured_quota(
    bbox_test_data: tuple[Any, dict[str, Any]],
) -> None:
    """Verify a custom area quota is reflected in the generated bounding box."""
    BoundingBox, position_report = bbox_test_data
    bbox = BoundingBox(max_area_square_degrees=100.0)
    bbox.update_position(position_report["lat"], position_report["lon"])

    assert bbox.area_square_degrees == 100.0
