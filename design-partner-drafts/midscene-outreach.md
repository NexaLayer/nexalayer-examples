# Midscene.js Outreach

**Priority: #4**

## Project Info

- Repository: https://github.com/web-infra-dev/midscene
- Site: https://midscenejs.com/
- Contact:
  - Via repository Issues / Maintainers
  - X `@codingzx` mentioned as contributor (VERIFY before using as official contact)
  - **Do NOT guess personal emails**

## Angle

Midscene uses Playwright. Show Session + local relay + budget cap + health rotation as a copy-paste Midscene config snippet. Fits into their existing Playwright/Puppeteer runtime.

## Example Location

`/node/midscene/` in this repository

## Issue Template

**Title**: Example: Midscene + a budget-capped proxy session for geo / exit health

**Body**:
```
I have a short Playwright-compatible setup that Midscene can reuse: create a proxy session with a hard spend cap, attach it through a local relay, and rotate when health recommends it after 403/429. No fingerprint or captcha-solving claims.

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/midscene

Happy to format this as a docs snippet if you have a preferred place for network/proxy setup.
```

## DM Template (Short)

**Subject**: Midscene.js + proxy sessions

**Body**:
```
Hi [Name] — I put together a small working example that hooks a budget-capped proxy session into Midscene (rotation + health after 403/429, cleanup included):

https://github.com/NexaLayer/nexalayer-examples/tree/main/node/midscene

It works with Midscene's Playwright runtime, and it does not claim fingerprinting or captcha solving. If it looks useful, I am happy to turn it into a docs snippet, and I can place a $50 test credit on an account for you to try it. No sales call — just want a design-partner sanity check.

Lewis Min, NexaLayer — https://docs.nexalayer.net/en/playwright
```

## DM Template (Longer - LinkedIn/Email if available)

**Subject**: Midscene.js example: proxy session + health-aware rotation

**Body**:
```
Hi [Name],

I maintain NexaLayer, a proxy session layer for agent browser runs (API + MCP). I wrote a concrete example for Midscene.js rather than a generic sales note:

- create a session after a hard per-key/daily spend cap
- attach it to Midscene's Playwright runtime (local relay when authenticated SOCKS5 is required)
- report 403/429, read health, rotate only when recommended
- tear down the session

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/midscene
Docs: https://docs.nexalayer.net/en/playwright

If this is useful, I would like to submit it as a docs snippet and offer a $50 test credit so you can run it yourselves. I am looking for a few design partners (a docs mention or a tweet is plenty) — not a same-day contract.

Lewis Min
https://www.nexalayer.net/
support@nexalayer.net
```

## Follow-up (1 week later)

```
Hi [Name] — just bumping the Midscene.js example in case it got buried: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/midscene. Happy to trim it to whatever format you prefer, or to drop the idea if it is not a fit. Thanks for reading.
```

## Success Criteria

- Example merged into Midscene docs (network/proxy section)
- Mention in Midscene documentation
- Maintainer accepts test credit or shares publicly
