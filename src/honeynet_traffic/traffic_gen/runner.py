"""Connect one vessel's live state to the generated traffic channel."""

from contextlib import aclosing

from honeynet_traffic.state import RedisHashClient, RedisStateStore
from honeynet_traffic.traffic_gen.formatters import format_snapshot
from honeynet_traffic.traffic_gen.publisher import publish_traffic
from honeynet_traffic.traffic_gen.ship import vessel_ticks


async def run_traffic(
    redis_client: RedisHashClient,
    mmsi: int,
    *,
    interval_seconds: float = 1.0,
    static_interval_seconds: float = 360.0,
) -> None:
    """Generate AIS and NMEA until cancelled. The caller owns the Redis client."""
    store = RedisStateStore(redis_client)
    async with aclosing(
        vessel_ticks(store, mmsi, interval_seconds=interval_seconds)
    ) as snapshots:
        await publish_traffic(
            redis_client,
            snapshots,
            format_nmea=format_snapshot,
            static_interval_seconds=static_interval_seconds,
        )
