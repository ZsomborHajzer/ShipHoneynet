"""Unit tests for extracting vessel fields from AIS messages."""

import importlib.util
import json
import sys
import types
from datetime import UTC, datetime
from pathlib import Path
from unittest.mock import patch


def load_system_status_module() -> types.ModuleType:
    """Load SystemStatus with its NMEA dependency replaced by a fake module."""
    source_path = (
        Path(__file__).resolve().parents[1]
        / "vdr"
        / "vdr_receiver"
        / "src"
        / "SystemStatus.py"
    )
    fake_pynmea2 = types.SimpleNamespace(GGA=type("GGA", (), {}))

    with patch.dict(sys.modules, {"pynmea2": fake_pynmea2}):
        spec = importlib.util.spec_from_file_location(
            "SystemStatus_under_test", source_path
        )
        assert spec is not None and spec.loader is not None
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
    return module


def test_add_ais_extracts_fields_from_recorded_position_report() -> None:
    """Verify recorded position and static reports update the expected fields."""
    fixture_path = Path(__file__).parent / "fixtures" / "position_report_sample.json"
    with fixture_path.open(encoding="utf-8") as sample_file:
        recorded_samples = json.load(sample_file)

    position_report = next(
        sample for sample in recorded_samples if sample["msg_type"] == "PositionReport"
    )
    static_data_report = next(
        sample for sample in recorded_samples if sample["msg_type"] == "ShipStaticData"
    )

    system_status_module = load_system_status_module()
    status = system_status_module.SystemStatus("cobham", enable_ais=True)
    status.add_ais(position_report)

    assert status.data["lat"] == 53.43307166666667
    assert status.data["lon"] == 5.774425
    assert status.data["hdg"] == 11

    status.add_ais(static_data_report)

    assert status.data["lat"] == 53.433075
    assert status.data["lon"] == 5.774495
    assert status.data["hdg"] == 11


def test_ais_timestamp_is_not_on_the_status_page() -> None:
    """Verify the receive timestamp is kept out of the page attackers can read."""
    status = load_system_status_module().SystemStatus("cobham", enable_ais=True)
    assert "ais_recv_timestamp" not in status.build_string()

    status.set_ais_recv_timestamp(datetime.now(UTC))
    assert "ais_recv_timestamp" not in status.build_string()
