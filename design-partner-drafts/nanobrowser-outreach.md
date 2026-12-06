# Nanobrowser Outreach

**Priority: #5**

## Project Info

- Repository: https://github.com/nanobrowser/nanobrowser
- Site: Check repository README/homepage field
- Contact:
  - Via repository Issues
  - Main contributor: `alexchenzl` (GitHub)
  - **Verify X/email before adding to outreach header; use Issue only if not confirmed**

## Angle

Local browser Agent extension. Create example showing "how to fill in NexaLayer session / local relay in settings" or inquire about their preferred custom proxy hook. Provide minimal working example.

## Example Location

`/node/nanobrowser/` in this repository

## Issue Template

**Title**: Hook for a budget-capped external proxy session (with health-aware rotation)

**Body**:
```
I would like to contribute a small example or settings hook so Nanobrowser can use an already-provisioned proxy session (host/port or a local unauthenticated relay), with a hard spend cap set outside the agent loop.

Behavior I can document:
- provision the session only after a key/daily cap is set;
- attach SOCKS5 via a loopback relay when the browser cannot do authenticated SOCKS5;
- on 403/429, report the event and rotate only when the session health API recommends it;
- always tear down the session.

I am not proposing fingerprinting or captcha solving. If you tell me the preferred setting (extension config vs launch flag), I will match it.

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/nanobrowser
```

## DM Template (Short - if contact verified)

**Subject**: Nanobrowser + proxy sessions

**Body**:
```
Hi [Name] — I put together a small working example that provisions a budget-capped proxy session for Nanobrowser (rotation + health after 403/429, cleanup included):

https://github.com/NexaLayer/nexalayer-examples/tree/main/node/nanobrowser

It does not claim fingerprinting or captcha solving. If it looks useful, I am happy to adapt it to Nanobrowser's current proxy configuration method (extension config, launch flags, etc.), and I can place a $50 test credit on an account for you to try it. No sales call — just want a design-partner sanity check.

Lewis Min, NexaLayer — https://docs.nexalayer.net/
```

## DM Template (Longer - if appropriate channel available)

**Subject**: Nanobrowser example: proxy session + health-aware rotation

**Body**:
```
Hi [Name],

I maintain NexaLayer, a proxy session layer for agent browser runs (API + MCP). I wrote a concrete example for Nanobrowser rather than a generic sales note:

- create a session after a hard per-key/daily spend cap
- provision config for Nanobrowser (local relay when authenticated SOCKS5 is required)
- report 403/429, read health, rotate only when recommended
- tear down the session

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/nanobrowser
Docs: https://docs.nexalayer.net/

If this is useful, I would like to submit it as a docs example or settings documentation and offer a $50 test credit so you can run it yourselves. I am looking for a few design partners (a docs mention or a tweet is plenty) — not a same-day contract.

Lewis Min
https://www.nexalayer.net/
support@nexalayer.net
```

## Follow-up (1 week later)

```
Hi [Name] — just bumping the Nanobrowser example in case it got buried: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/nanobrowser. Happy to adjust to your preferred proxy config format, or to drop the idea if it is not a fit. Thanks for reading.
```

## Success Criteria

- Example merged into Nanobrowser docs or settings
- Mention in Nanobrowser README/documentation
- Maintainer accepts test credit or shares publicly
