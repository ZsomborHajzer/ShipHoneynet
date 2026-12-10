import importlib.util
import json
import unittest
from pathlib import Path


def load_bbox_module():
    source_path = Path(__file__).resolve().parents[1] / "src" / "DynamicBoundingBox.py"
    spec = importlib.util.spec_from_file_location("DynamicBoundingBox_under_test", source_path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class DynamicBoundingBoxTests(unittest.TestCase):
    def setUp(self):
        fixture_path = Path(__file__).parent / "fixtures" / "position_report_sample.json"
        with fixture_path.open(encoding="utf-8") as fixture_file:
            samples = json.load(fixture_file)
        self.position_report = next(
            sample for sample in samples if sample["msg_type"] == "PositionReport"
        )
        self.BoundingBox = load_bbox_module().DynamicBoundingBox

    def test_bbox_uses_full_quota_and_recenters_on_each_fresh_position(self):
        bbox = self.BoundingBox()
        latitude = self.position_report["lat"]
        longitude = self.position_report["lon"]

        self.assertIsNone(bbox.bbox)
        bbox.update_position(latitude, longitude)
        first_bounds = bbox.bbox
        self.assertAlmostEqual((first_bounds[0] + first_bounds[2]) / 2, latitude)
        self.assertAlmostEqual((first_bounds[1] + first_bounds[3]) / 2, longitude)
        self.assertEqual(bbox.area_square_degrees, 400.0)

        new_latitude, new_longitude = 54.0, 6.0
        bbox.update_position(new_latitude, new_longitude)
        recentered_bounds = bbox.bbox
        self.assertAlmostEqual((recentered_bounds[0] + recentered_bounds[2]) / 2, new_latitude)
        self.assertAlmostEqual((recentered_bounds[1] + recentered_bounds[3]) / 2, new_longitude)
        self.assertEqual(bbox.area_square_degrees, 400.0)

    def test_bbox_preserves_full_quota_at_geographic_edges(self):
        bbox = self.BoundingBox()
        bbox.update_position(90.0, 180.0)

        bounds = bbox.bbox
        self.assertEqual(bounds, [70.0, 160.0, 90.0, 180.0])
        self.assertEqual(bbox.area_square_degrees, 400.0)

    def test_bbox_uses_the_configured_quota(self):
        bbox = self.BoundingBox(max_area_square_degrees=100.0)
        bbox.update_position(self.position_report["lat"], self.position_report["lon"])

        self.assertEqual(bbox.area_square_degrees, 100.0)


if __name__ == "__main__":
    unittest.main()