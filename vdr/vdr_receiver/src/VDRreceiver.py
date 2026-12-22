#!/usr/bin/env python3
import json
import os
import socket
from datetime import datetime, timezone

import pynmea2
import asyncio
import threading
import websockets
import ssl
from urllib.parse import urlencode
from SystemStatus import SystemStatus
from SystemHeader import SystemHeader
from DynamicBoundingBox import DynamicBoundingBox

HOST = "vdr_player" 
PORT = 50100
site = "cobham"

# Settings come from .env, which docker-compose.yml passes in (see .env.example).
ais_source_url = "wss://ais.openwaters.io/v1/stream"
ais_source_key = os.environ.get("OPENWATERS_AIS_TOKEN") #openwaters also works without API token, but then it has lower limits

# Open Waters only accepts the MMSI as a number. Without an MMSI, AIS is off
# and the position comes from the VDR replay.
mmsi = os.environ.get("MMSI")
ship_mmsi = int(mmsi) if mmsi else None
enable_ais = ship_mmsi is not None

ais_bbox = DynamicBoundingBox(
    max_area_square_degrees=400.0 if ais_source_key else 100.0
)


def build_stream_url():
    if not ais_source_key:
        return ais_source_url
    return f"{ais_source_url}?{urlencode({'key': ais_source_key})}"


def build_subscribe_message():
    subscription = {
        "type": "subscribe",
        "mmsi": [ship_mmsi]
    }
    bbox = ais_bbox.bbox
    if bbox is not None:
        subscription["bbox"] = [bbox]
    print(json.dumps(subscription))
    return json.dumps(subscription)


default_subscribe_message = build_subscribe_message()

status = SystemStatus(site, enable_ais)
header = SystemHeader(site, enable_ais)

async def connect_ais_stream():
    # Create an SSL context that does not verify certificates
    ssl_context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    ssl_context.check_hostname = False
    ssl_context.verify_mode = ssl.CERT_NONE

    while True:
        try:
            async with websockets.connect(build_stream_url(), ssl=ssl_context) as websocket:
                await websocket.send(build_subscribe_message())

                while True:
                    message_json = await websocket.recv()
                    try:
                        message = json.loads(message_json)
                    except json.JSONDecodeError as e:
                        print("Invalid JSON from AIS source: " + str(e))
                        continue

                    print(message)

                    try:
                        message_type = message["msg_type"]

                        if (message_type == "PositionReport"
                                and str(message.get("mmsi")) == str(ship_mmsi)):
                            # the message parameter contains a key of the message type which contains the message itself
                            ais_message = message['message']
                            ais_bbox.update_position(message["lat"], message["lon"])

                            timestamp = datetime.now(timezone.utc)

                            print(
                                f"[{timestamp}] ShipId: {message['mmsi']} "
                                f"Latitude: {message['lat']} Longitude: {message['lon']}")

                            status.add_ais(message)
                            status.set_ais_recv_timestamp(timestamp)
                            header.add_ais(ais_message)

                            await websocket.send(build_subscribe_message())
                            print("AIS message added to status and header")
                    except KeyError as e:
                        print("KeyError, key: " + str(e))
                    except ValueError as e:
                        print("Invalid AIS position: " + str(e))

        except (websockets.ConnectionClosed, OSError) as e:
            print("CONNECTION TO AIS SOURCE LOST!! Trying to reconnect in 3 seconds... Error message: " + str(e))

            await asyncio.sleep(3)


def start_websocket():
    asyncio.run(connect_ais_stream())


def main():
    # Start the WebSocket connection in a separate thread
    if enable_ais:
        threading.Thread(target=start_websocket).start()
    else:
        print("MMSI is not set, so AIS is off")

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


if __name__ == "__main__":
    main()
