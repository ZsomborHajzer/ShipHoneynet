from datetime import datetime, timezone

import pynmea2


captureVariables = {
    "hdg": "TrueHeading",
    #TODO: ADD MORE VARIABLES!!!
}

class SystemStatus:
    def __init__(self, site: str, enable_ais: bool):
        self.site = site
        self.enable_ais = enable_ais
        self.data = {
            "Safari": "",
            "ml": "ON",
            "ref": "ON(ACTIVE)",
            "txm": "OFF",
            "srd": 30,
            "lat": "29.145613 N",
            "lon": "90.207703 W",
            "hdg": 342.2,
            "gps": "LOCKED",
            "snm": "CUSTOM",
            "slon": 53.0,
            "ssp": "W",
            "frq": 1126.6,
            "sk": 0.0,
            "bd": 2,
            "txp": "H",
            "sptn": "SKY_SEARCH",
            "ant": "PRIMARY_REFLECTOR",
            "lnb": "XPOL",
            "agc": 1788,
            "az": 122.7,
            "el": 37.3,
            "cl": 0.0,
            "cp": 0.0,
            "lp": 42.8,
            "rel": 143.1,
            "errs": "",
            "thr": 100,
            "athr": 1551,
            "lock": "OFF",
            "lerr": "0,4,0",
            "lini": "1,4,0",
            "lpwr": "2,4,1",
            "ltar": "3,4,0",
            "ltr": "5,3,0",
            "lsr": "4,4,0"
        }
        # Time of the last AIS message, for gap handling. Not in self.data,
        # because everything there is written to the page attackers can read.
        self.ais_recv_timestamp = datetime.now(timezone.utc)

    def add_gga(self, msg: pynmea2.GGA):
        if not self.enable_ais:
            self.data["lat"] = str(round(msg.latitude, 3)) + " " + msg.lat_dir
            self.data["lon"] = str(round(msg.longitude, 3)) + " " + msg.lon_dir


    def build_string(self):
        return ";".join([f"{k}={v}" for k,v in self.data.items()])

    def put_file(self):
        with open(f"pages/{self.site}/getSysStatus.html", "w") as f:
            f.write(self.build_string())

    def add_ais(self, message):
        try:
            self.data["lat"] = message['lat']
            self.data["lon"] = message['lon']
        except KeyError:
            print("lat/lon KeyError")

        ais_message = message["message"]

        for k, v in captureVariables.items(): #this ensures all available variables are captured
            try:
                self.data[k] = ais_message[v]
            except KeyError:
                print(k + " = " + v + " KeyError!")


    def set_ais_recv_timestamp(self, ais_recv_timestamp):
        self.ais_recv_timestamp = ais_recv_timestamp