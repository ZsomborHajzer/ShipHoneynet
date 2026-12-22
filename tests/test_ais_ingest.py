"""Offline unit tests for the AIS receiver and its message handling."""

import contextlib
import importlib.util
import io
import json
import sys
import types
from pathlib import Path
from typing import Any, Self
from unittest.mock import AsyncMock, Mock, call, patch

import pytest


def load_receiver_module(
    api_key: str | None = None, mmsi: str | None = "244710742"
) -> types.ModuleType:
    """Load the receiver with mocked dependencies and the given .env values."""
    source_path = (
        Path(__file__).resolve().parents[1]
        / "vdr"
        / "vdr_receiver"
        / "src"
        / "VDRreceiver.py"
    )
    bbox_path = source_path.parent / "DynamicBoundingBox.py"
    bbox_spec = importlib.util.spec_from_file_location("DynamicBoundingBox", bbox_path)
    assert bbox_spec is not None and bbox_spec.loader is not None
    bbox_module = importlib.util.module_from_spec(bbox_spec)
    bbox_spec.loader.exec_module(bbox_module)

    fake_pynmea2 = types.SimpleNamespace(
        ParseError=type("ParseError", (Exception,), {}),
        parse=Mock(),
        types=types.SimpleNamespace(
            talker=types.SimpleNamespace(
                GGA=type("GGA", (), {}),
                HDG=type("HDG", (), {}),
                GSV=type("GSV", (), {}),
            )
        ),
    )

    fake_websockets = types.SimpleNamespace(
        ConnectionClosed=type("ConnectionClosed", (Exception,), {}),
        connect=Mock(),
    )

    fake_status = types.SimpleNamespace(SystemStatus=Mock())
    fake_header = types.SimpleNamespace(SystemHeader=Mock())
    env = {"OPENWATERS_AIS_TOKEN": api_key, "MMSI": mmsi}
    fake_dotenv = types.SimpleNamespace(
        dotenv_values=Mock(return_value={k: v for k, v in env.items() if v is not None})
    )

    dependencies = {
        "pynmea2": fake_pynmea2,
        "websockets": fake_websockets,
        "SystemStatus": fake_status,
        "SystemHeader": fake_header,
        "DynamicBoundingBox": bbox_module,
        "dotenv": fake_dotenv,
    }
    with patch.dict(sys.modules, dependencies):
        spec = importlib.util.spec_from_file_location(
            "VDRreceiver_ais_ingest_test", source_path
        )
        assert spec is not None and spec.loader is not None
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
    return module


class StopRetrying(Exception):
    """Stop the mocked reconnect loop during tests."""


class FakeWebSocket:
    """Provide an async WebSocket context backed by queued messages."""

    def __init__(self, messages: list[str]) -> None:
        """Initialize incoming messages and collect outgoing messages."""
        self.messages = iter(messages)
        self.sent_messages: list[str] = []

    async def __aenter__(self) -> Self:
        """Enter the fake WebSocket context."""
        return self

    async def __aexit__(
        self, exc_type: object, exc_value: object, traceback: object
    ) -> None:
        """Leave the fake context without suppressing exceptions."""

    async def send(self, message: str) -> None:
        """Record a message sent by the receiver."""
        self.sent_messages.append(message)

    async def recv(self) -> str:
        """Return the next queued message or simulate a dropped connection."""
        try:
            return next(self.messages)
        except StopIteration:
            raise OSError("connection lost")


class StopReceiving(Exception):
    """Stop the mocked TCP receiver loop after its queued payloads are consumed."""


class FakeSocket:
    """Provide a context-managed socket backed by queued payloads."""

    def __init__(self, payloads: list[bytes]) -> None:
        """Initialize the payload queue for the fake socket."""
        self.payloads = iter(payloads)

    def __enter__(self) -> Self:
        """Enter the fake socket context."""
        return self

    def __exit__(self, exc_type: object, exc_value: object, traceback: object) -> None:
        """Leave the fake context without suppressing exceptions."""

    def connect(self, address: tuple[str, int]) -> None:
        """Record the address used to connect the fake socket."""
        self.address = address

    def recv(self, size: int) -> bytes:
        """Return the next queued payload or stop when the queue is empty."""
        try:
            return next(self.payloads)
        except StopIteration:
            raise StopReceiving


@pytest.fixture
def recorded_ais_samples() -> tuple[dict[str, Any], dict[str, Any]]:
    """Load the recorded position and static-data AIS messages."""
    fixture_path = Path(__file__).parent / "fixtures" / "position_report_sample.json"
    with fixture_path.open(encoding="utf-8") as fixture_file:
        samples = json.load(fixture_file)
    position_report = next(
        sample for sample in samples if sample["msg_type"] == "PositionReport"
    )
    static_data_report = next(
        sample for sample in samples if sample["msg_type"] == "ShipStaticData"
    )
    return position_report, static_data_report


@pytest.mark.asyncio
async def test_ingests_recorded_position_report_and_ignores_static_data(
    recorded_ais_samples: tuple[dict[str, Any], dict[str, Any]],
) -> None:
    """Verify mocked ingestion, subscription updates, and handling of static data."""
    position_report, static_data_report = recorded_ais_samples
    receiver = load_receiver_module()
    websocket = FakeWebSocket(
        [json.dumps(position_report), json.dumps(static_data_report)]
    )
    connect = Mock(side_effect=[websocket, OSError("test reconnect")])
    sleep = AsyncMock(side_effect=[None, StopRetrying()])

    with (
        patch.object(receiver.websockets, "connect", connect),
        patch.object(receiver.asyncio, "sleep", sleep),
        contextlib.redirect_stdout(io.StringIO()),
        pytest.raises(StopRetrying),
    ):
        await receiver.connect_ais_stream()

    assert connect.call_count == 2
    assert connect.call_args_list[0].args == (receiver.ais_source_url,)
    assert isinstance(connect.call_args_list[0].kwargs["ssl"], receiver.ssl.SSLContext)
    assert (
        connect.call_args_list[0].kwargs["ssl"]
        is connect.call_args_list[1].kwargs["ssl"]
    )
    assert len(websocket.sent_messages) == 2
    initial_subscription = json.loads(websocket.sent_messages[0])
    recentered_subscription = json.loads(websocket.sent_messages[1])
    assert initial_subscription == {
        "type": "subscribe",
        "mmsi": [244710742],
    }
    assert recentered_subscription["mmsi"] == [244710742]
    assert len(recentered_subscription["bbox"]) == 1
    bounds = recentered_subscription["bbox"][0]
    assert (bounds[0] + bounds[2]) / 2 == pytest.approx(position_report["lat"])
    assert (bounds[1] + bounds[3]) / 2 == pytest.approx(position_report["lon"])
    assert (bounds[2] - bounds[0]) * (bounds[3] - bounds[1]) == pytest.approx(
        receiver.ais_bbox.max_area_square_degrees
    )
    receiver.status.add_ais.assert_called_once_with(position_report)
    receiver.status.set_ais_recv_timestamp.assert_called_once()
    received_at = receiver.status.set_ais_recv_timestamp.call_args.args[0]
    assert received_at.tzinfo is not None
    receiver.header.add_ais.assert_called_once_with(position_report["message"])
    assert sleep.await_args_list == [call(3), call(3)]
    assert receiver.ais_bbox.max_area_square_degrees == 100.0


@pytest.mark.asyncio
async def test_malformed_position_report_is_logged_without_status_update() -> None:
    """Verify malformed position events are logged without updating receiver state."""
    receiver = load_receiver_module()
    websocket = FakeWebSocket(
        [json.dumps({"msg_type": "PositionReport", "mmsi": 244710742})]
    )
    connect = Mock(side_effect=[websocket, OSError("test reconnect")])
    sleep = AsyncMock(side_effect=StopRetrying())

    with (
        patch.object(receiver.websockets, "connect", connect),
        patch.object(receiver.asyncio, "sleep", sleep),
        contextlib.redirect_stdout(io.StringIO()) as output,
        pytest.raises(StopRetrying),
    ):
        await receiver.connect_ais_stream()

    assert "KeyError" in output.getvalue()
    receiver.status.add_ais.assert_not_called()
    receiver.status.set_ais_recv_timestamp.assert_not_called()
    receiver.header.add_ais.assert_not_called()


def test_native_stream_token_uses_personal_area_quota() -> None:
    """Verify a configured native-stream token selects the personal area quota."""
    receiver = load_receiver_module("personal token+")

    assert (
        receiver.build_stream_url()
        == "wss://ais.openwaters.io/v1/stream?key=personal+token%2B"
    )
    assert receiver.ais_bbox.max_area_square_degrees == 400.0


def test_start_websocket_runs_the_async_receiver() -> None:
    """Verify the WebSocket entry point schedules the async receiver."""
    receiver = load_receiver_module()

    with (
        patch.object(receiver, "connect_ais_stream", new=Mock()) as connect,
        patch.object(receiver.asyncio, "run") as run,
    ):
        receiver.start_websocket()

    run.assert_called_once_with(connect.return_value)


def test_main_dispatches_gga_hdg_and_gsv_without_starting_a_thread() -> None:
    """Verify NMEA sentence types update the expected status and header fields."""
    receiver = load_receiver_module()
    GGA = receiver.pynmea2.types.talker.GGA
    HDG = receiver.pynmea2.types.talker.HDG
    GSV = receiver.pynmea2.types.talker.GSV
    gga, hdg, gsv = GGA(), HDG(), GSV()
    receiver.pynmea2.parse.side_effect = [
        gga,
        hdg,
        gsv,
        receiver.pynmea2.ParseError("invalid NMEA sentence"),
    ]
    fake_socket = FakeSocket([b"gga", b"hdg", b"gsv", b"bad"])

    with (
        patch.object(receiver.threading, "Thread") as thread,
        patch.object(receiver.socket, "socket", return_value=fake_socket),
        contextlib.redirect_stdout(io.StringIO()),
        pytest.raises(StopReceiving),
    ):
        receiver.main()

    thread.assert_called_once_with(target=receiver.start_websocket)
    thread.return_value.start.assert_called_once_with()
    assert fake_socket.address == (receiver.HOST, receiver.PORT)
    receiver.status.add_gga.assert_called_once_with(gga)
    receiver.header.add_gga.assert_called_once_with(gga)
    receiver.header.add_hdg.assert_called_once_with(hdg)
    receiver.header.add_gsv.assert_called_once_with(gsv)
    receiver.status.put_file.assert_has_calls([call(), call(), call()])
    receiver.header.put_file.assert_has_calls([call(), call(), call()])


def test_without_mmsi_ais_is_off_and_not_started() -> None:
    """Verify the receiver does not connect to the AIS source without an MMSI."""
    receiver = load_receiver_module(mmsi=None)

    with (
        patch.object(receiver.threading, "Thread") as thread,
        patch.object(receiver.socket, "socket", return_value=FakeSocket([])),
        contextlib.redirect_stdout(io.StringIO()),
        pytest.raises(StopReceiving),
    ):
        receiver.main()

    assert receiver.enable_ais is False
    thread.assert_not_called()
