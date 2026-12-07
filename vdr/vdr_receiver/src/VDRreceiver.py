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
from dotenv import dotenv_values

HOST = "vdr_player" 
PORT = 50100
site = "cobham"

config = dotenv_values(".env")

enable_ais = True
ais_source_url = "wss://ais.openwaters.io/v1/stream"
ais_source_key = config.get("AIS_SOURCE_TOKEN") #openwaters also works without API token, but then it has lower limits

print(ais_source_key)

ship_mmsi = 244710742#"244615779"

status = SystemStatus(site, enable_ais)
header = SystemHeader(site, enable_ais)

async def connect_ais_stream():
    # Create an SSL context that does not verify certificates
    ssl_context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    ssl_context.check_hostname = False
    ssl_context.verify_mode = ssl.CERT_NONE

    async with websockets.connect(ais_source_url, ssl=ssl_context) as websocket:
        subscribe_message = {
            "type": "subscribe",
            "APIKey": ais_source_key,
            #"bbox": [[8.886, -79.422, 9.514, -80.191]],
            "mmsi": [ship_mmsi] #a list of integers is expected
        }

        subscribe_message_json = json.dumps(subscribe_message)
        await websocket.send(subscribe_message_json)

        async for message_json in websocket:
            message = json.loads(message_json)

            print(message)

            try:
                message_type = message["msg_type"]

                if message_type == "PositionReport":
                # the message parameter contains a key of the message type which contains the message itself
                    ais_message = message['message']
                    print(
                        f"[{datetime.now(timezone.utc)}] ShipId: {ais_message['UserID']} Latitude: {ais_message['Latitude']} Longitude: {ais_message['Longitude']}")

                    status.add_ais(ais_message)
                    header.add_ais(ais_message)
            except KeyError:
                pass


def start_websocket():
    asyncio.run(connect_ais_stream())


# Start the WebSocket connection in a separate thread
threading.Thread(target=start_websocket).start()

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.connect((HOST, PORT))

    while True:
        payload = s.recv(1024).decode("utf-8")
        #print(payload.strip())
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
