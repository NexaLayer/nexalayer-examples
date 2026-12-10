# Rebrowser (`rebrowser-playwright`) + NexaLayer SOCKS5 Session

Runnable Node.js example connecting **Rebrowser** (`rebrowser-playwright`) to a **NexaLayer SOCKS5 proxy session** through an unauthenticated local `127.0.0.1` relay (`proxy-chain`), with locale/timezone alignment, budget pre-check, telemetry, and `finally` cleanup.

Full documentation: **[Rebrowser Proxy Setup](https://docs.nexalayer.net/en/rebrowser)** · **[Spend limits](https://docs.nexalayer.net/en/budgets)** · **[MCP server](https://docs.nexalayer.net/en/mcp)**

## Why a local relay?

`rebrowser-playwright` and `rebrowser-puppeteer` patch runtime automation leaks, but proxy transport still runs inside Chromium, which rejects `username`/`password` on `socks5://` proxy servers (`Browser does not support socks5 proxy authentication`). Bridging the active NexaLayer SOCKS5 session through a `127.0.0.1` relay keeps upstream credentials out of Chromium flags and logs.

For `rebrowser-puppeteer`, use the same local relay and pass `--proxy-server=${localRelay}` without calling `page.authenticate()` (see [`node/puppeteer-socks5-relay`](../puppeteer-socks5-relay) and the [Rebrowser docs](https://docs.nexalayer.net/en/rebrowser)).

## Setup

```bash
npm install
npx rebrowser-playwright install chromium
cp .env.example .env
# Edit .env with your NEXALAYER_API_KEY
npm start
```

## Safety

- Creating a session can incur real charges against your NexaLayer balance. Set `key_limit_usd` and UTC `daily_limit_usd` caps first (`PUT /v1/account/budget`).
- Use only on destinations you are authorized to access under [NexaLayer Terms](https://www.nexalayer.net/terms); back off on HTTP 429 or blocks.
- `finally` always closes the browser, closes the local relay, and terminates the NexaLayer session.
