# Puppeteer Proxy Server + NexaLayer SOCKS5 Relay

Runnable Node.js example connecting **Puppeteer** to a **NexaLayer SOCKS5 proxy session** through a local unauthenticated `127.0.0.1` relay (`proxy-chain`).

Full documentation: **[Puppeteer Proxy Server and SOCKS5 Sessions](https://docs.nexalayer.net/en/puppeteer)** · **[Spend limits](https://docs.nexalayer.net/en/budgets)** · **[MCP server](https://docs.nexalayer.net/en/mcp)**

## Why a local relay instead of `page.authenticate()`?

- Chromium ignores or rejects `user:pass@` embedded in `--proxy-server` or `createBrowserContext({ proxyServer })`.
- `page.authenticate()` supplies HTTP authentication headers and **does not complete SOCKS5 username/password negotiation**.
- Bridging the upstream NexaLayer SOCKS5 session with a local unauthenticated `127.0.0.1` relay lets Puppeteer route page, subresource, and WebSocket traffic cleanly without logging credentials or needing a page-level `puppeteer-proxy` request-interception wrapper.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your NEXALAYER_API_KEY
npm start
```

Set `PUPPETEER_USE_CONTEXT=1` in `.env` to test per-context proxy isolation via `browser.createBrowserContext({ proxyServer })`.

> **Container note (`ALL_PROXY=socks5h://`)**: If your shell or container exports `ALL_PROXY=socks5h://...`, unset it for Chromium so navigations do not fail with `ERR_EMPTY_RESPONSE`.

## Safety

- Creating a session can incur real charges against your NexaLayer balance. Configure hard per-key and daily caps first (`PUT /v1/account/budget`).
- Credentials are read in private memory via `?include_credentials=true` and never logged.
- `finally` always closes Puppeteer, closes the local relay, and terminates the NexaLayer session.
