# NexaLayer Examples

Runnable examples for NexaLayer managed network sessions.

**Keep using proxies. Stop managing them.**

NexaLayer provides hosted network Sessions for Playwright, Puppeteer, Browser Use, Stagehand, Rebrowser, Camoufox, AI agents, and automation scripts. These examples show how to query products, check budgets, create Sessions, connect authenticated SOCKS5 proxies safely, report telemetry, read health, and clean up resources.

中文入口: [README.zh-CN.md](./README.zh-CN.md)

## Scenario guide

| Scenario | Example | Recommended for |
| --- | --- | --- |
| First API call | [Python Quick Start](./python/quickstart) | Everyone |
| Playwright | [Playwright basic session](./playwright/basic-session) | Browser automation |
| Puppeteer SOCKS5 | [Puppeteer proxy server + local relay](./node/puppeteer-socks5-relay) | `--proxy-server` & `createBrowserContext` isolation |
| Rebrowser | [Rebrowser (`rebrowser-playwright`) + relay](./node/rebrowser) | Chromium SOCKS5 relay + locale/timezone |
| Camoufox | [Camoufox native RFC 1929 / persistent relay](./python/camoufox) | Firefox SOCKS5 + `persistent_context` workaround |
| Dynamic proxy script | [Dynamic Session](./python/dynamic-session) | Data access and short-lived jobs |
| Fixed network identity | [Static Session](./python/static-session) | Compliant long-running tasks |
| Diagnose proxy issues | [Telemetry + Health](./playwright/telemetry-health) | Technical teams |
| Reproduce performance claims | [Benchmark harness](./playwright/benchmark-harness) | Reviewers and technical buyers |

## Design Partner Examples

Integration examples for browser automation frameworks and AI agents:

| Framework | Example | Type | Notes |
| --- | --- | --- | --- |
| Browser Use | [Browser Use + NexaLayer](./python/browser-use) | Python | Local/open-source only |
| Stagehand | [Stagehand + NexaLayer](./node/stagehand) | Node.js | LOCAL env only |
| Skyvern | [Skyvern + NexaLayer](./python/skyvern) | Python | Self-hosted only |
| Midscene.js | [Midscene + NexaLayer](./node/midscene) | Node.js | Playwright-based |
| Nanobrowser | [Nanobrowser + NexaLayer](./node/nanobrowser) | Node.js | Local browser agent |

These examples demonstrate:
- Budget-capped proxy sessions with hard spending limits
- Health-aware rotation (rotate only when API recommends)
- Proper error reporting (403/429 events)
- Local SOCKS5 relay setup for authenticated proxies
- Complete cleanup patterns

**Important**: These examples target local/self-hosted deployments only, not cloud-hosted versions.

## Safety and billing

- Examples that create Sessions may create real paid resources.
- Eligible new accounts may receive up to $1 in trial credit, subject to availability. Check your balance before ordering. Sign up at https://www.nexalayer.net/. Trial sessions use Dynamic Proxy Pool 2 (`dynamic_2`), up to 0.2 GB per session; example defaults keep larger quantities so funded accounts can run them as-is. Recharge for continued use. Use `provisioning_mode=existing` for resources already configured by support.
- Every Session example includes timeout handling and `finally` cleanup.
- Do not use these examples to violate target website terms or applicable law.
- Never commit `.env`, API keys, proxy credentials, cookies, or account passwords.

## Requirements

- Python 3.9+ for Python examples
- Node.js 18+ for Node/Playwright examples
- `NEXALAYER_API_KEY`
- Optional `NEXALAYER_BASE_URL`, defaulting to `https://api.nexalayer.net/v1`
- Optional `NEXALAYER_PRODUCT_NO` when you need a specific product

## Documentation

- Homepage: https://www.nexalayer.net/
- For AI Agents & MCP (`npx -y @nexalayer/mcp`): https://www.nexalayer.net/agents/ · https://docs.nexalayer.net/en/mcp
- English Quickstart: https://docs.nexalayer.net/en/quickstart
- Chinese Quick Start: https://docs.nexalayer.net/zh/quick-start
- Browser Guides: [Playwright](https://docs.nexalayer.net/en/playwright) · [Puppeteer](https://docs.nexalayer.net/en/puppeteer) · [Browser Use](https://docs.nexalayer.net/en/browser-use) · [Stagehand](https://docs.nexalayer.net/en/stagehand) · [Rebrowser](https://docs.nexalayer.net/en/rebrowser) · [Camoufox](https://docs.nexalayer.net/en/camoufox)
- Proxy Spend Caps: https://docs.nexalayer.net/en/budgets · https://docs.nexalayer.net/en/browser-agent-spend-cap
- API Reference: https://docs.nexalayer.net/api-reference/openapi
