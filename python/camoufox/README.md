# Camoufox + NexaLayer SOCKS5 Session

Runnable Python example connecting **Camoufox** (Firefox-based) to a **NexaLayer SOCKS5 proxy session**, supporting both:

1. **Standard launch (`persistent_context=False`)**: uses Camoufox's native **RFC 1929** SOCKS5 username/password authentication directly (`proxy={"server": "socks5://host:port", "username": ..., "password": ...}` + `geoip=True`) — no local relay needed.
2. **Persistent profile (`CAMOUFOX_PERSISTENT_CONTEXT=1`)**: supports passing an unauthenticated `127.0.0.1` loopback relay via `LOCAL_RELAY_URL` if your Camoufox / `camoucore` build hits `NS_ERROR_CONNECTION_REFUSED` with authenticated SOCKS5 in persistent-context mode.

Full documentation: **[Camoufox Proxy and SOCKS5 Setup](https://docs.nexalayer.net/en/camoufox)** · **[Spend limits](https://docs.nexalayer.net/en/budgets)** · **[MCP server](https://docs.nexalayer.net/en/mcp)**

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
camoufox fetch
cp .env.example .env
# Edit .env with your NEXALAYER_API_KEY
python main.py
```

## Protocol & Safety Notes

- A TCP-only local loopback relay (`LOCAL_RELAY_URL`) proxies HTTP/HTTPS TCP traffic only; UDP and WebRTC do not traverse a TCP-only loopback relay.
- Creating a session can incur real charges against your NexaLayer balance. Configure hard per-key and UTC daily caps first (`PUT /v1/account/budget`).
- Use only on destinations you are authorized to access under [NexaLayer Terms](https://www.nexalayer.net/terms); back off on HTTP 429 or blocks.
- `finally` always closes Camoufox and terminates the NexaLayer session.
