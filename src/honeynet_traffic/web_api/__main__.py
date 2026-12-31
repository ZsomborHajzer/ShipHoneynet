"""Run the control panel on port 8000."""

import uvicorn

from honeynet_traffic.web_api.app import create_app

if __name__ == "__main__":
    uvicorn.run(create_app(), host="0.0.0.0", port=8000)
