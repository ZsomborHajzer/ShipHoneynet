# ShipHoneynet

[![CI](https://github.com/ZsomborHajzer/ShipHoneynet/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/ZsomborHajzer/ShipHoneynet/actions/workflows/ci.yml)

Ship honeynet: the Cobham VSAT honeypot (SNARE, Tanner, VDR, Suricata) and the
new live traffic simulation in `src/honeynet_traffic/`.

## Development setup

Needs Python 3.12.

```bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
pre-commit install             # runs the checks on every commit
```

## Checks

CI runs these on every push and pull request. Run them before you push:

```bash
ruff check .     # lint (ruff check --fix . fixes most issues)
ruff format .    # format the code
mypy             # strict type check
pytest           # tests with coverage
```

New code goes in `src/honeynet_traffic/`, its tests in `tests/test_<module>.py`.
The legacy folders (`snare/`, `tanner/`, `vdr/`, `data/`) are not checked.
