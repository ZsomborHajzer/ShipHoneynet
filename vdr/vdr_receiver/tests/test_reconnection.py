import importlib.util
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, Mock, call, patch


def load_receiver_module():
    source_path = Path(__file__).resolve().parents[1] / "src" / "VDRreceiver.py"
    bbox_path = source_path.parent / "DynamicBoundingBox.py"
    bbox_spec = importlib.util.spec_from_file_location("DynamicBoundingBox", bbox_path)
    bbox_module = importlib.util.module_from_spec(bbox_spec)
    bbox_spec.loader.exec_module(bbox_module)
    fake_websockets = types.ModuleType("websockets")
    fake_websockets.ConnectionClosed = type("ConnectionClosed", (Exception,), {})
    fake_websockets.connect = Mock()
    fake_status = types.ModuleType("SystemStatus")
    fake_status.SystemStatus = Mock()
    fake_header = types.ModuleType("SystemHeader")
    fake_header.SystemHeader = Mock()
    fake_dotenv = types.ModuleType("dotenv")
    fake_dotenv.dotenv_values = Mock(return_value={})

    dependencies = {
        "pynmea2": types.ModuleType("pynmea2"),
        "websockets": fake_websockets,
        "SystemStatus": fake_status,
        "SystemHeader": fake_header,
        "DynamicBoundingBox": bbox_module,
        "dotenv": fake_dotenv,
    }
    with patch.dict(sys.modules, dependencies):
        spec = importlib.util.spec_from_file_location("VDRreceiver_under_test", source_path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
    return module


class StopRetrying(Exception):
    pass


class DisconnectingWebSocket:
    async def __aenter__(self):
        return self

    async def send(self, message):
        pass

    async def __aexit__(self, exc_type, exc_value, traceback):
        return False

    async def recv(self):
        raise OSError("connection lost")


class ReconnectionTests(unittest.IsolatedAsyncioTestCase):
    async def test_retries_after_disconnect_and_waits_three_seconds(self):
        receiver = load_receiver_module()
        connect = Mock(side_effect=[DisconnectingWebSocket(), OSError("reconnect failed")])
        sleep = AsyncMock(side_effect=[None, StopRetrying()])

        with patch.object(receiver.websockets, "connect", connect), patch.object(receiver.asyncio, "sleep", sleep):
            with self.assertRaises(StopRetrying):
                await receiver.connect_ais_stream()

        self.assertEqual(connect.call_count, 2)
        self.assertEqual(sleep.await_args_list, [call(3), call(3)])


if __name__ == "__main__":
    unittest.main()