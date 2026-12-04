#!/usr/bin/env python3
import json
import socket
from datetime import datetime, timezone

import pynmea2
import asyncio
import threading
import websockets
import ssl
from SystemStatus import SystemStatus
from SystemHeader import SystemHeader

HOST = "vdr_player" 
PORT = 50100
site = "cobham"

enable_ais = True
ais_stream_url = "wss://stream.aisstream.io/v0/stream"
ais_stream_key = "c2012d157f153b646e4d1f24768fddcdd34e73ab" # Replace with your own key - this is a test key

status = SystemStatus(site, enable_ais)
header = SystemHeader(site, enable_ais)

async def connect_ais_stream():
    # Create an SSL context that does not verify certificates
    ssl_context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    ssl_context.check_hostname = False
    ssl_context.verify_mode = ssl.CERT_NONE

    async with websockets.connect("wss://stream.aisstream.io/v0/stream", ssl=ssl_context) as websocket:
        subscribe_message = {
            "APIKey": ais_stream_key,
            "BoundingBoxes": [[[-90, -180], [90, 180]]],
            "FiltersShipMMSI": ["244615779"]
        }

        subscribe_message_json = json.dumps(subscribe_message)
        await websocket.send(subscribe_message_json)

        async for message_json in websocket:
            message = json.loads(message_json)
            message_type = message["MessageType"]

            if message_type == "PositionReport":
                # the message parameter contains a key of the message type which contains the message itself
                ais_message = message['Message']['PositionReport']
                print(f"[{datetime.now(timezone.utc)}] ShipId: {ais_message['UserID']} Latitude: {ais_message['Latitude']} Latitude: {ais_message['Longitude']}")

                status.add_ais(ais_message)
                header.add_ais(ais_message)

def start_websocket():
    asyncio.run(asyncio.run(connect_ais_stream()))


# Start the WebSocket connection in a separate thread
threading.Thread(target=start_websocket).start()

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.connect((HOST, PORT))

    while True:
        payload = s.recv(1024).decode("utf-8")
        print(payload.strip())
        try:
            msg = pynmea2.parse(payload, check=False)

            if isinstance(msg, pynmea2.types.talker.GGA):
                status.add_gga(msg)
                header.add_gga(msg)
            if isinstance(msg, pynmea2.types.talker.HDG):
                header.add_hdg(msg)
            if isinstance(msg, pynmea2.types.talker.GSV):
                header.add_gsv(msg)

            status.put_file()
            header.put_file()
        except pynmea2.ParseError as e:
            pass
        continue
