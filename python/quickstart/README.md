# Python Quick Start

Creates a dynamic Session, uses `proxy.full_url` with `requests`, reports telemetry, reads health, and terminates the Session.

This example may create a real paid Session. Eligible new accounts may receive up to $1 in trial credit, subject to availability — check your balance before ordering. Trial accounts must use `dynamic_2` with quantity ≤ 0.2; this example’s default quantity is sized for funded accounts.

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install requests
cp .env.example .env
export NEXALAYER_API_KEY=agk_your_key
python main.py
```

