import math


class DynamicBoundingBox:
    def __init__(
        self,
        max_area_square_degrees: float = 400.0,
    ):
        if not math.isfinite(max_area_square_degrees) or max_area_square_degrees <= 0:
            raise ValueError("max_area_square_degrees must be positive")

        self.max_area_square_degrees = max_area_square_degrees
        self._max_side_degrees = math.sqrt(max_area_square_degrees)
        if self._max_side_degrees ** 2 > max_area_square_degrees:
            self._max_side_degrees = math.nextafter(self._max_side_degrees, 0.0)
        self._center = None

    @property
    def bbox(self):
        return self._bounds()

    @property
    def area_square_degrees(self):
        bounds = self._bounds()
        if bounds is None:
            return 0.0
        min_lat, min_lon, max_lat, max_lon = bounds
        return (max_lat - min_lat) * (max_lon - min_lon)

    def _bounds(self):
        if self._center is None:
            return None

        latitude, longitude = self._center
        min_latitude = min(
            max(latitude - self._max_side_degrees / 2, -90.0),
            90.0 - self._max_side_degrees,
        )
        min_longitude = min(
            max(longitude - self._max_side_degrees / 2, -180.0),
            180.0 - self._max_side_degrees,
        )
        return [
            min_latitude,
            min_longitude,
            min_latitude + self._max_side_degrees,
            min_longitude + self._max_side_degrees,
        ]

    def update_position(self, latitude: float, longitude: float):
        latitude = float(latitude)
        longitude = float(longitude)
        if not math.isfinite(latitude) or not -90.0 <= latitude <= 90.0:
            raise ValueError("latitude must be between -90 and 90")
        if not math.isfinite(longitude) or not -180.0 <= longitude <= 180.0:
            raise ValueError("longitude must be between -180 and 180")

        self._center = (latitude, longitude)