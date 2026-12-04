import pynmea2
from decimal import Decimal

from util import calculate_sat_position, get_random_signal_strength

class SystemHeader:
    def __init__(self, site: str, enable_ais: bool):
        self.site = site
        self.enable_ais = enable_ais
        self.data = {
            "agc": 1590, #0 to 4095
            "hdg": 25.0,
            "lp": 42.8,
            "slon": "53.0 W",
            "az": 151.1,
            "el": 37.6,
            "rel": 183.0
        }

    def add_hdg(self, msg: pynmea2.HDG):
        if not self.enable_ais:
            self.data["hdg"] = msg.heading
        self.data["agc"] = round(get_random_signal_strength(self.data["agc"], 0, 4095, 0.1), 0)

    def add_gga(self, msg: pynmea2.GGA):
        (slon, slat) = calculate_sat_position(msg.longitude, msg.latitude, self.data["el"], self.data["az"])
        self.data["slon"] = str(round(slon, 3)) + " " + msg.lon_dir

    def add_gsv(self, msg: pynmea2.GSV):
        self.data["az"] = round(float(msg.azimuth_1), 1)
        self.data["el"] = round(float(msg.elevation_deg_1), 1)

        relative = Decimal(self.data["az"]) - Decimal(self.data["hdg"])

        if relative < 0:
            relative = 360 + relative

        self.data["rel"] = float(relative)

    def put_file(self):
        with open(f"pages/{self.site}/getHeadBarStatus.html", "w") as f:
            f.write(self.build_string())

    def build_string(self):
        return ";".join([f"{k}={v}" for k,v in self.data.items()])

    def add_ais(self, ais_message):
        self.data["hdg"] = ais_message["TrueHeading"]