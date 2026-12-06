# Skyvern Outreach

**Priority: #3**

## Project Info

- Repository: https://github.com/Skyvern-AI/skyvern
- Site: https://www.skyvern.com
- Contact:
  - Founder: Suchintan Singh (GitHub `suchintan`, X `@Suchintan` - verify before sending)
  - Core contributor: Winton Zheng (GitHub `wintonzheng`)
  - Support email: support@skyvern.com (product support only, NOT for sales)

## Important Notes

- **DO NOT resend the old cold email** that was drafted but not sent on 2026-11-28
- Only contact via GitHub Issue + X/LinkedIn DM with **working self-hosted example attached**
- Skyvern Cloud already has proxy infrastructure - **not pitching replacement**

## Angle

Help **SELF-HOSTED/open-source Skyvern only**. Show how to inject external Session (rotation + hard budget cap) into self-hosted browser launch config. NOT trying to replace their cloud proxy network.

## Example Location

`/python/skyvern/` in this repository

## Issue Template

**Title**: Self-hosted example: budget-capped external proxy session + health-aware rotation

**Body**:
```
Skyvern Cloud already has proxy networks — this is not a pitch to replace that.

For self-hosted Skyvern, I wrote a small helper that provisions a budget-capped proxy session and points the browser at a local relay, then rotates only when session health recommends it after 403/429. No captcha solving or fingerprint claims.

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/python/skyvern

If you have a preferred config hook (env var vs browser settings), I will fit the example to it. I can also put a $50 test credit on an account for you to try this (pending my own approval step) if useful.
```

## DM Template (Short - GitHub/X)

**Subject**: Self-hosted Skyvern + proxy sessions

**Body**:
```
Hi [Name] — I put together a small working example that hooks a budget-capped proxy session into self-hosted Skyvern (rotation + health after 403/429, cleanup included):

https://github.com/NexaLayer/nexalayer-examples/tree/main/python/skyvern

This is for self-hosted Skyvern only — not trying to replace Skyvern Cloud's proxy infrastructure. If it looks useful for the open-source version, I am happy to adapt it to your current config format, and I can place a $50 test credit on an account for you to try it. No sales call — just want a design-partner sanity check.

Lewis Min, NexaLayer — https://docs.nexalayer.net/
```

## DM Template (Longer - LinkedIn)

**Subject**: Self-hosted Skyvern example: proxy session + health-aware rotation

**Body**:
```
Hi [Name],

I maintain NexaLayer, a proxy session layer for agent browser runs (API + MCP). I wrote a concrete example for self-hosted Skyvern rather than a generic sales note:

- create a session after a hard per-key/daily spend cap
- attach it to self-hosted Skyvern (local relay when authenticated SOCKS5 is required)
- report 403/429, read health, rotate only when recommended
- tear down the session

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/python/skyvern
Docs: https://docs.nexalayer.net/

Skyvern Cloud already has proxy infrastructure — this is specifically for self-hosted/open-source deployments. If this is useful, I would like to submit it as a docs example and offer a $50 test credit so you can run it yourselves. I am looking for a few design partners (a docs mention is plenty) — not a same-day contract.

Lewis Min
https://www.nexalayer.net/
support@nexalayer.net
```

## Follow-up (1 week later)

```
Hi [Name] — just bumping the self-hosted Skyvern example in case it got buried: https://github.com/NexaLayer/nexalayer-examples/tree/main/python/skyvern. Happy to adjust to your config format, or to drop the idea if it is not a fit. Thanks for reading.
```

## Success Criteria

- Example merged into self-hosted docs
- Mention in Skyvern self-hosted documentation
- Maintainer accepts test credit or publicly mentions
