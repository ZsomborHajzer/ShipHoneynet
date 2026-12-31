"""Poll Redis and refresh the Cobham pages once a second."""

from __future__ import annotations

import os
import time
from pathlib import Path

import redis

from honeynet_traffic.state.store import RedisStateStore
from honeynet_traffic.vsat_feeder.feeder import (
    parse_selected_mmsi,
    refresh_status_files,
)


def main() -> None:
    """Keep rewriting the status files for the selected MMSI."""
    redis_url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
    output_dir = Path(os.environ.get("VSAT_OUTPUT_DIR", "data/snare/pages/cobham"))
    client = redis.Redis.from_url(redis_url, decode_responses=True)
    store = RedisStateStore(client)
    while True:
        try:
            raw = client.get("control:mmsi") or os.environ.get("VSAT_MMSI", "")
            mmsi = parse_selected_mmsi(raw)
            if mmsi is not None:
                refresh_status_files(store, mmsi, output_dir)
        except redis.RedisError:
            pass
        time.sleep(1)


if __name__ == "__main__":
    main()
