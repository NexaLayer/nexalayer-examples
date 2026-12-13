# Dynamic Session Demo

Dynamic Sessions are useful for short-lived jobs where explicit rotation is acceptable after timeout, 403, 429, or similar failures.

This example may create a real paid Session. Eligible new accounts may receive up to $1 in trial credit, subject to availability — check your balance before ordering. Trial accounts must use `dynamic_2` with quantity ≤ 0.2; this example’s default quantity is sized for funded accounts.

```bash
pip install requests
export NEXALAYER_API_KEY=agk_your_key
python main.py
```

