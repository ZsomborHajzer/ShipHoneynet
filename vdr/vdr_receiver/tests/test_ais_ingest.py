import asyncio
import contextlib
import importlib.util
import io
import json
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, Mock, call, patch


def load_receiver_module(api_key=None):
    source_path = Path(__file__).resolve().parents[1] / "src" / "VDRreceiver.py"
    bbox_path = source_path.parent / "DynamicBoundingBox.py"
    bbox_spec = importlib.util.spec_from_file_location("DynamicBoundingBox", bbox_path)
    bbox_module = importlib.util.module_from_spec(bbox_spec)
    bbox_spec.loader.exec_module(bbox_module)

    fake_pynmea2 = types.ModuleType("pynmea2")
    fake_pynmea2.ParseError = type("ParseError", (Exception,), {})
    fake_pynmea2.parse = Mock()
    fake_pynmea2.types = types.SimpleNamespace(
        talker=types.SimpleNamespace(
            GGA=type("GGA", (), {}),
            HDG=type("HDG", (), {}),
            GSV=type("GSV", (), {}),
        )
    )

    fake_websockets = types.ModuleType("websockets")
    fake_websockets.ConnectionClosed = type("ConnectionClosed", (Exception,), {})
    fake_websockets.connect = Mock()

    fake_status = types.ModuleType("SystemStatus")
    fake_status.SystemStatus = Mock()
    fake_header = types.ModuleType("SystemHeader")
    fake_header.SystemHeader = Mock()
    fake_dotenv = types.ModuleType("dotenv")
    fake_dotenv.dotenv_values = Mock(
        return_value={"AIS_SOURCE_TOKEN": api_key} if api_key is not None else {}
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
        spec = importlib.util.spec_from_file_location("VDRreceiver_ais_ingest_test", source_path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
    return module


class StopRetrying(Exception):
    pass


class FakeWebSocket:
    def __init__(self, messages):
        self.messages = iter(messages)
        self.sent_messages = []

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        return False

    async def send(self, message):
        self.sent_messages.append(message)

    async def recv(self):
        try:
            return next(self.messages)
        except StopIteration:
            raise OSError("connection lost")


class StopReceiving(Exception):
    pass


class FakeSocket:
    def __init__(self, payloads):
        self.payloads = iter(payloads)

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return False

    def connect(self, address):
        self.address = address

    def recv(self, size):
        try:
            return next(self.payloads)
        except StopIteration:
            raise StopReceiving


class AISIngestTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        fixture_path = Path(__file__).parent / "fixtures" / "position_report_sample.json"
        with fixture_path.open(encoding="utf-8") as fixture_file:
            self.samples = json.load(fixture_file)

        self.position_report = next(
            sample for sample in self.samples if sample["msg_type"] == "PositionReport"
        )
        self.static_data_report = next(
            sample for sample in self.samples if sample["msg_type"] == "ShipStaticData"
        )

    async def test_ingests_recorded_position_report_and_ignores_static_data(self):
        receiver = load_receiver_module()
        websocket = FakeWebSocket(
            [json.dumps(self.position_report), json.dumps(self.static_data_report)]
        )
        connect = Mock(side_effect=[websocket, OSError("test reconnect")])
        sleep = AsyncMock(side_effect=[None, StopRetrying()])

        with patch.object(receiver.websockets, "connect", connect), patch.object(
            receiver.asyncio, "sleep", sleep
        ), contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaises(StopRetrying):
                await receiver.connect_ais_stream()

        self.assertEqual(connect.call_count, 2)
        self.assertEqual(connect.call_args_list[0].args, (receiver.ais_source_url,))
        self.assertIsInstance(connect.call_args_list[0].kwargs["ssl"], receiver.ssl.SSLContext)
        self.assertIs(
            connect.call_args_list[0].kwargs["ssl"],
            connect.call_args_list[1].kwargs["ssl"],
        )
        self.assertEqual(len(websocket.sent_messages), 2)
        initial_subscription = json.loads(websocket.sent_messages[0])
        recentered_subscription = json.loads(websocket.sent_messages[1])
        self.assertEqual(initial_subscription, {
            "type": "subscribe",
            "mmsi": [244710742],
        })
        self.assertEqual(recentered_subscription["mmsi"], [244710742])
        self.assertEqual(len(recentered_subscription["bbox"]), 1)
        bounds = recentered_subscription["bbox"][0]
        self.assertAlmostEqual((bounds[0] + bounds[2]) / 2, self.position_report["lat"])
        self.assertAlmostEqual((bounds[1] + bounds[3]) / 2, self.position_report["lon"])
        self.assertAlmostEqual(
            (bounds[2] - bounds[0]) * (bounds[3] - bounds[1]),
            receiver.ais_bbox.max_area_square_degrees,
        )
        receiver.status.add_ais.assert_called_once_with(self.position_report)
        receiver.status.set_ais_recv_timestamp.assert_called_once()
        received_at = receiver.status.set_ais_recv_timestamp.call_args.args[0]
        self.assertIsNotNone(received_at.tzinfo)
        receiver.header.add_ais.assert_called_once_with(self.position_report["message"])
        self.assertEqual(sleep.await_args_list, [call(3), call(3)])
        self.assertEqual(receiver.ais_bbox.max_area_square_degrees, 100.0)

    async def test_malformed_position_report_is_logged_without_status_update(self):
        receiver = load_receiver_module()
        websocket = FakeWebSocket([
            json.dumps({"msg_type": "PositionReport", "mmsi": 244710742})
        ])
        connect = Mock(side_effect=[websocket, OSError("test reconnect")])
        sleep = AsyncMock(side_effect=StopRetrying())

        with patch.object(receiver.websockets, "connect", connect), patch.object(
            receiver.asyncio, "sleep", sleep
        ), contextlib.redirect_stdout(io.StringIO()) as output:
            with self.assertRaises(StopRetrying):
                await receiver.connect_ais_stream()

        self.assertIn("KeyError", output.getvalue())
        receiver.status.add_ais.assert_not_called()
        receiver.status.set_ais_recv_timestamp.assert_not_called()
        receiver.header.add_ais.assert_not_called()


class ReceiverEntryPointTests(unittest.TestCase):
    def test_native_stream_token_uses_personal_area_quota(self):
        receiver = load_receiver_module("personal token+")

        self.assertEqual(
            receiver.build_stream_url(),
            "wss://ais.openwaters.io/v1/stream?key=personal+token%2B",
        )
        self.assertEqual(receiver.ais_bbox.max_area_square_degrees, 400.0)

    def test_start_websocket_runs_the_async_receiver(self):
        receiver = load_receiver_module()

        with patch.object(receiver, "connect_ais_stream", new=Mock()) as connect, patch.object(
            receiver.asyncio, "run"
        ) as run:
            receiver.start_websocket()

        run.assert_called_once_with(connect.return_value)

    def test_main_dispatches_gga_hdg_and_gsv_without_starting_a_thread(self):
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

        with patch.object(receiver.threading, "Thread") as thread, patch.object(
            receiver.socket, "socket", return_value=fake_socket
        ), contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaises(StopReceiving):
                receiver.main()

        thread.assert_called_once_with(target=receiver.start_websocket)
        thread.return_value.start.assert_called_once_with()
        self.assertEqual(fake_socket.address, (receiver.HOST, receiver.PORT))
        receiver.status.add_gga.assert_called_once_with(gga)
        receiver.header.add_gga.assert_called_once_with(gga)
        receiver.header.add_hdg.assert_called_once_with(hdg)
        receiver.header.add_gsv.assert_called_once_with(gsv)
        receiver.status.put_file.assert_has_calls([call(), call(), call()])
        receiver.header.put_file.assert_has_calls([call(), call(), call()])


if __name__ == "__main__":
    unittest.main()