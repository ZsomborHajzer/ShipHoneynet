# Generated NMEA and AIS channel

`traffic-gen` publishes to the Redis Pub/Sub channel `nmea:generated`. Each
message contains one UTF-8 JSON object with three fields.

| Field | Type | Meaning |
| --- | --- | --- |
| `mmsi` | integer | MMSI of the selected vessel from the P2-1 snapshot. |
| `timestamp` | string | ISO 8601 UTC timestamp of the snapshot, including the UTC offset. All sentences from one tick share this value. |
| `sentence` | string | One checksummed NMEA 0183 sentence or AIS `!AIVDM` fragment, without CR or LF. |

```json
{
  "mmsi": 244710742,
  "timestamp": "2026-12-21T12:35:19+00:00",
  "sentence": "$GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,*47"
}
```

The TCP fan-out can extract `sentence` and append `\r\n`. The VSAT feeder
can parse the sentences it needs. The recorder can use the UTC timestamp and
MMSI directly and label source by channel. Raw observations use `ais:raw`.

## Publishing

Pass the P2-1 iterator to the publisher for one selected vessel.

```python
from honeynet_traffic.traffic_gen import vessel_ticks
from honeynet_traffic.traffic_gen.publisher import publish_traffic

await publish_traffic(
    redis_client,
    vessel_ticks(state_store, mmsi, interval_seconds=1.0),
    format_nmea=format_snapshot,  # Optional until the NMEA formatters are available.
    static_interval_seconds=360.0,
)
```

`format_snapshot` receives the tick's `VesselState` and returns zero or more
checksummed NMEA sentences. AIS remains available when this formatter is
omitted. No publication occurs before the first usable state. A gap in AIS
fixes leaves the P2-1 prediction running at the configured interval.

The publisher sends a Type 1 report once per tick, then the two Type 5
fragments when due, followed by any NMEA sentences in formatter order. Type 5
is sent on the first tick and then on the first tick at or after the configured
interval. Its consecutive fragments share a sequence digit that advances
modulo 10 for each static report. A missed interval does not trigger a burst of
old reports.

Redis Pub/Sub delivers to connected subscribers in publication order and does
not replay missed messages. Zero subscribers is a successful publication.
If a Redis command raises an error, the caller receives the error. A tick may
have partially published and the publisher does not replay it.

## Redis integration test

Set `TRAFFIC_TEST_REDIS_URL` to an isolated real Redis instance and run
`tests/test_traffic_gen_publisher.py` with pytest. The test seeds one vessel,
waits for the subscription acknowledgement, and checks delivery of AIS and
NMEA messages. Use a separate test instance because Pub/Sub channels are
shared across Redis database numbers. The shared CI fixture can provide this
URL when running the test.
