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

Start one generator per selected vessel using a synchronous Redis client.
The caller owns the client and can cancel the task to stop generation.

```python
from honeynet_traffic.traffic_gen.runner import run_traffic

await run_traffic(
    redis_client,
    mmsi,
    interval_seconds=1.0,
    static_interval_seconds=360.0,
)
```

`run_traffic` reads `state:<mmsi>` through `RedisStateStore` and passes
`vessel_ticks` and `format_snapshot` to `publish_traffic`. It waits for the
first usable state and continues projecting through AIS gaps. Direct callers
of `publish_traffic` can still omit the formatter for AIS only or supply a
custom formatter.

Each tick uses one UTC snapshot for both protocols. The formatter supplies
each checksum once. NMEA order is HDG, GSV, GGA, RMC, VTG, HDT, ROT. Missing
heading omits HDG and HDT. ROT converts signed AIS codes to degrees per
minute and skips missing or direction-only codes (±127). The runner has no
depth source, so DPT and DBT are omitted.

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

## Integration handoffs

- P4-3 publishes start, stop and MMSI selection commands. Coordinate the
  traffic-gen listener with M5 before P5-1 deployment. Its ownership is
  still open. It should cancel and await the previous task before starting
  another vessel. Calling the runner does not subscribe to commands.
- P2-6 still needs a passing Redis test in CI. M6 supplies the isolated
  fixture and test URL. Without the URL the integration test skips.
- For P5-3, compare decoded values with the tick snapshot at protocol
  precision. AIS second 62 marks a projected position. NMEA uses UTC tick
  time and switches to estimated mode when the snapshot is stale. Use the
  JSON timestamp to correlate reports. The recorded-trace test with VSAT
  output remains part of P5-3.
