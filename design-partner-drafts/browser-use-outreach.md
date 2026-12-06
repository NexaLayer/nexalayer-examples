# Browser Use Outreach

**Priority: #1 (First to contact)**

## Project Info

- Repository: https://github.com/browser-use/browser-use
- Docs: https://docs.browser-use.com/
- Contact:
  - GitHub org: `browser-use`
  - X/Twitter: `@browser_use`
  - Co-founders: Gregor Žunič `@gregpr07`, Magnus Müller `@mamagnus00`

## Angle

Target **local/open-source Browser Use only** (self-hosted browser), NOT Browser Use Cloud's bundled residential proxy. Create minimal example:
- Create NexaLayer Session
- Map to current version `ProxySettings`
- Budget cap
- Report 403/429 and check health
- Rotate when health recommends it

## Example Location

`/python/browser-use/` in this repository

## Issue Template

**Title**: Example: bring-your-own proxy session with health-aware rotation and a spend cap

**Body**:
```
Hi — I wrote a small, copy-pasteable example for local Browser Use that:

1. provisions an external proxy session (NexaLayer) after a hard spend cap is set;
2. maps credentials into ProxySettings (or a local SOCKS5 relay when Chromium cannot do authenticated SOCKS5);
3. reports 403/429-style events and rotates only when session health recommends it;
4. tears the session down in cleanup.

It does not claim fingerprinting or captcha solving. Happy to adapt the snippet to your current constructor names if you want it under examples/ or the proxy docs. 

Repo: https://github.com/NexaLayer/nexalayer-examples/tree/main/python/browser-use
```

## DM Template (Short - X/GitHub)

**Subject**: Browser Use + budget-capped proxy sessions

**Body**:
```
Hi [Name] — I put together a small working example that hooks a budget-capped proxy session into Browser Use (rotation + health after 403/429, cleanup included):

https://github.com/NexaLayer/nexalayer-examples/tree/main/python/browser-use

It is meant for local / self-hosted use, and it does not claim fingerprinting or captcha solving. If it looks useful, I am happy to turn it into a docs PR, and I can place a $50 test credit on an account for you to try it. No sales call — just want a design-partner sanity check.

Lewis Min, NexaLayer — https://docs.nexalayer.net/en/browser-use
```

## DM Template (Longer - LinkedIn/Email)

**Subject**: Browser Use example: proxy session + health-aware rotation

**Body**:
```
Hi [Name],

I maintain NexaLayer, a proxy session layer for agent browser runs (API + MCP). I wrote a concrete example for Browser Use rather than a generic sales note:

- create a session after a hard per-key/daily spend cap
- attach it to Browser Use (local relay when authenticated SOCKS5 is required)
- report 403/429, read health, rotate only when recommended
- tear down the session

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/python/browser-use
Docs: https://docs.nexalayer.net/en/browser-use

If this is useful for local / self-hosted users, I would like to submit it as a docs/example PR and offer a $50 test credit so you can run it yourselves. I am looking for a few design partners (a docs mention or a tweet is plenty) — not a same-day contract.

Lewis Min
https://www.nexalayer.net/
support@nexalayer.net
```

## Follow-up (1 week later if no response)

```
Hi [Name] — just bumping the Browser Use example in case it got buried: https://github.com/NexaLayer/nexalayer-examples/tree/main/python/browser-use. Happy to trim it to a 5–10 line snippet in whatever shape you prefer, or to drop the idea if it is not a fit. Thanks for reading.
```

## Success Criteria

- Example merged into Browser Use examples/ or docs
- Mention in Browser Use documentation
- Co-founder tweets/shares once
