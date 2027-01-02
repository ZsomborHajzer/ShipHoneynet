# VSAT feeder

The feeder reads the selected vessel from Redis and rewrites the two Cobham
status files once a second.

| Source | Meaning |
| --- | --- |
| `control:mmsi` | MMSI chosen on the control panel |
| `VSAT_MMSI` | Fallback MMSI when `control:mmsi` is empty |
| `state:<mmsi>` | Canonical vessel state written by the state store |

The output directory defaults to `data/snare/pages/cobham`. Override it with
`VSAT_OUTPUT_DIR`. Redis defaults to `redis://localhost:6379/0` and can be
changed with `REDIS_URL`.

Each cycle writes:

- `getSysStatus.html` in the `SystemStatus.build_string()` key order
- `getHeadBarStatus.html` in the `SystemHeader.build_string()` key order

Both files are one line of `key=value` pairs joined by `;`. A missing Redis
hash leaves the previous files in place. A stale vessel sets `ml=OFF`,
`ref=OFF`, and `gps=UNLOCKED`.

```bash
python -m honeynet_traffic.vsat_feeder
```
