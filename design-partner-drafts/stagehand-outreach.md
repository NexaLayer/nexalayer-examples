# Stagehand Outreach

**Priority: #2**

## Project Info

- Repository: https://github.com/browserbase/stagehand
- Site: https://stagehand.dev
- Contact:
  - README mentions: Contact Miguel Gonzalez or Paul Klein on Discord for larger changes
  - GitHub: `miguelg719` (Miguel Gonzalez), `pkiv` (Paul Klein)
  - Note: Verify X/Twitter handles before sending

## Angle

Target **LOCAL Stagehand only** (`env: "LOCAL"` with self-hosted browser), NOT Browserbase Cloud (which has its own proxy infrastructure). Example shows:
- Local Stagehand + NexaLayer Session
- Budget cap
- Health-aware rotation

## Important

Per their README: For larger PRs, contact on Discord first. Don't submit a large PR directly.

## Example Location

`/node/stagehand/` in this repository

## Issue Template

**Title**: Docs/example: local Stagehand with a bring-your-own proxy session

**Body**:
```
For users running Stagehand locally (not Browserbase cloud), I have a short example that creates a budget-capped proxy session, points the local browser at it (via a loopback relay when authenticated SOCKS5 is required), and rotates only when session health recommends it after 403/429.

This is complementary to Browserbase cloud proxies, not a replacement.

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/stagehand

Happy to adjust field names to the current local launch API, and to talk on Discord first if you prefer that to a PR.
```

## DM Template (Short)

**Subject**: Local Stagehand + proxy sessions

**Body**:
```
Hi [Name] — I put together a small working example that hooks a budget-capped proxy session into local Stagehand (rotation + health after 403/429, cleanup included):

https://github.com/NexaLayer/nexalayer-examples/tree/main/node/stagehand

It is meant for local use (env: "LOCAL"), and it does not claim fingerprinting or captcha solving. If it looks useful, I am happy to turn it into a docs PR (or discuss on Discord first per your README), and I can place a $50 test credit on an account for you to try it. No sales call — just want a design-partner sanity check.

Lewis Min, NexaLayer — https://docs.nexalayer.net/
```

## DM Template (Longer - LinkedIn/Email)

**Subject**: Local Stagehand example: proxy session + health-aware rotation

**Body**:
```
Hi [Name],

I maintain NexaLayer, a proxy session layer for agent browser runs (API + MCP). I wrote a concrete example for local Stagehand (env: "LOCAL") rather than a generic sales note:

- create a session after a hard per-key/daily spend cap
- attach it to local Stagehand (local relay when authenticated SOCKS5 is required)
- report 403/429, read health, rotate only when recommended
- tear down the session

Example: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/stagehand
Docs: https://docs.nexalayer.net/

This is complementary to Browserbase Cloud proxies, not a replacement. If this is useful for local users, I would like to submit it as a docs/example (or discuss on Discord first per your README) and offer a $50 test credit so you can run it yourselves. I am looking for a few design partners (a docs mention or a tweet is plenty) — not a same-day contract.

Lewis Min
https://www.nexalayer.net/
support@nexalayer.net
```

## Follow-up (1 week later)

```
Hi [Name] — just bumping the local Stagehand example in case it got buried: https://github.com/NexaLayer/nexalayer-examples/tree/main/node/stagehand. Happy to adjust to whatever format you prefer, or to drop the idea if it is not a fit. Thanks for reading.
```

## Success Criteria

- Example merged into Stagehand docs or examples
- Mention in Stagehand local setup documentation
- Maintainer accepts test credit or shares publicly
