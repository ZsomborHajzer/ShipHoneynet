"""Unit tests for WebSocket reconnection behavior in the AIS receiver."""

import importlib.util
import sys
import types
from pathlib import Path
from unittest.mock import AsyncMock, Mock, call, patch

import pytest


def load_receiver_module():
    """Load the receiver module with external dependencies mocked."""
    source_path = (Path(__file__).resolve().parents[1]
                   / "vdr" / "vdr_receiver" / "src" / "VDRreceiver.py")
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
        spec = importlib.util.spec_from_file_location("VDRreceiver_under_test",
                                                      source_path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
    return module


class StopRetrying(Exception):
    """Stop the mocked reconnect loop after the expected retry assertions."""

    pass


class DisconnectingWebSocket:
    """Simulate a WebSocket that fails whenever the receiver reads a message."""

    async def __aenter__(self):
        """Return this fake WebSocket as its async context manager."""
        return self

    async def send(self, message):
        """Accept subscription messages without sending them over a network."""
        pass

    async def __aexit__(self, exc_type, exc_value, traceback):
        """Exit the fake WebSocket context without suppressing exceptions."""
        return False

    async def recv(self):
        """Raise a connection error to exercise the receiver retry path."""
        raise OSError("connection lost")


@pytest.mark.asyncio
async def test_retries_after_disconnect_and_waits_three_seconds():
    """Verify disconnects trigger reconnect attempts separated by three seconds."""
    receiver = load_receiver_module()
    connect = Mock(side_effect=[DisconnectingWebSocket(), OSError("reconnect failed")])
    sleep = AsyncMock(side_effect=[None, StopRetrying()])

    with (patch.object(receiver.websockets, "connect", connect),
          patch.object(receiver.asyncio, "sleep", sleep)):
        with pytest.raises(StopRetrying):
            await receiver.connect_ais_stream()

    assert connect.call_count == 2
    assert sleep.await_args_list == [call(3), call(3)]