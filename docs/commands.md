# Control commands

The control panel publishes to the Redis stream `commands`. It does not start
or stop containers.

| Field | Meaning |
| --- | --- |
| `action` | `set_mmsi`, `start`, or `stop` |
| `mmsi` | Selected MMSI, or empty if none is set |
| `issued_at` | UTC time of the command |

The selected MMSI is also stored in `control:mmsi`. The running flag is stored
in `control:running`. The VSAT feeder reads `control:mmsi`.

```bash
python -m honeynet_traffic.web_api
```

The page is served on port 8000.
