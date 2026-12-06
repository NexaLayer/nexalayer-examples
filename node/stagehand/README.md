# Stagehand + NexaLayer

Demonstrates how to use NexaLayer proxy sessions with **LOCAL Stagehand** (not Browserbase Cloud).

This example shows:
- Creating a budget-capped NexaLayer session
- Mapping it to Stagehand's local browser launch options via a local relay
- Reporting HTTP errors (403/429) to NexaLayer
- Checking session health and rotating when recommended
- Proper cleanup

## Prerequisites

```bash
npm install
```

## Configuration

Create a `.env` file or export:

```bash
export NEXALAYER_API_KEY="your-api-key"
export NEXALAYER_PRODUCT_NO="your-product-no"  # Optional, auto-picks first static product
export OPENAI_API_KEY="your-openai-key"  # For Stagehand LLM
```

## Local SOCKS5 Relay

Chromium/Chrome often cannot authenticate to SOCKS5 proxies directly. The recommended approach is to run a local unauthenticated relay that forwards to NexaLayer's authenticated SOCKS5.

See the official documentation:
- https://docs.nexalayer.net/en/browser-use (similar pattern for Stagehand)

## Running

```bash
npm start
```

## Important Notes

1. **LOCAL Stagehand only**: This is for `env: "LOCAL"` with your own browser, NOT for Browserbase Cloud (which already has proxy infrastructure).

2. **No captcha/fingerprint claims**: This example does not claim to solve captchas or provide advanced fingerprinting.

3. **Health-aware rotation**: The example checks NexaLayer's `/health` endpoint after errors and only rotates when the API recommends it (`consider_rotate` or `rotate_now`).

4. **Budget caps**: Always set spending limits on your NexaLayer API key before creating sessions.

## Discord First

For larger PRs to Stagehand, the maintainers request you discuss on Discord first (see their README).

## References

- Stagehand: https://github.com/browserbase/stagehand
- Stagehand Docs: https://stagehand.dev
- NexaLayer Docs: https://docs.nexalayer.net
- NexaLayer API: https://docs.nexalayer.net/api-reference/openapi
