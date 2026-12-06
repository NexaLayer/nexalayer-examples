# Skyvern Self-Hosted + NexaLayer

Demonstrates how to use NexaLayer proxy sessions with **SELF-HOSTED Skyvern** (not Skyvern Cloud).

This example shows:
- Creating a budget-capped NexaLayer session
- Generating configuration for a local SOCKS5 relay
- Reporting HTTP errors (403/429) to NexaLayer
- Checking session health and rotating when recommended
- Proper cleanup

## Prerequisites

```bash
pip install -r requirements.txt
```

You'll also need a local SOCKS5 relay (e.g., gost, dante, or similar) to handle authentication.

## Configuration

Create a `.env` file or export:

```bash
export NEXALAYER_API_KEY="your-api-key"
export NEXALAYER_PRODUCT_NO="your-product-no"  # Optional, auto-picks first static product
```

## Setup

1. Run this script to provision a NexaLayer session:

```bash
python main.py
```

2. The script will output the NexaLayer SOCKS5 host, port, username, and password. Set up a local relay (e.g., gost, dante) that:
   - Listens on `127.0.0.1:1080` without authentication
   - Forwards to the NexaLayer upstream with the provided credentials

```bash
# Example: gost relay configuration
# Use the host, port, username, password from the script output
gost -L=:1080 -F="socks5://UPSTREAM_WITH_CREDENTIALS"
```

Refer to your relay tool's documentation for credential configuration syntax.

3. Configure your self-hosted Skyvern to use the local relay:

```
Proxy: http://127.0.0.1:1080
```

4. The session will remain active. Press Ctrl+C when done to clean up.

## Local SOCKS5 Relay

Skyvern's browser (Chromium) often cannot authenticate to SOCKS5 proxies directly. The recommended approach is to run a local unauthenticated relay that forwards to NexaLayer's authenticated SOCKS5.

See the official documentation for similar patterns:
- https://docs.nexalayer.net/en/browser-use

## Important Notes

1. **SELF-HOSTED Skyvern only**: Skyvern Cloud already has proxy infrastructure. This is NOT a pitch to replace that.

2. **Health-aware rotation**: The example checks NexaLayer's `/health` endpoint after errors and only rotates when the API recommends it (`consider_rotate` or `rotate_now`).

3. **Budget caps**: Always set spending limits on your NexaLayer API key before creating sessions.

## Reporting Events

After 403/429 errors in Skyvern, call:

```python
from main import report_event, check_health_and_rotate

# Read session ID from file
with open(".nexalayer_session") as f:
    session_id = f.read().strip()

report_event(session_id, "http_error")
should_rotate = check_health_and_rotate(session_id)
if should_rotate:
    # Create a new session
    pass
```

## References

- Skyvern: https://github.com/Skyvern-AI/skyvern
- Skyvern Docs: https://www.skyvern.com
- NexaLayer Docs: https://docs.nexalayer.net
- NexaLayer API: https://docs.nexalayer.net/api-reference/openapi
