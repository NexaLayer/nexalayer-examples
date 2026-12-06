# Midscene.js + NexaLayer

Demonstrates how to use NexaLayer proxy sessions with **Midscene.js**.

This example shows:
- Creating a budget-capped NexaLayer session
- Mapping it to Midscene's Playwright runtime via a local relay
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
export OPENAI_API_KEY="your-openai-key"  # For Midscene AI operations
```

## Local SOCKS5 Relay

Chromium/Chrome often cannot authenticate to SOCKS5 proxies directly. The recommended approach is to run a local unauthenticated relay that forwards to NexaLayer's authenticated SOCKS5.

See the official documentation:
- https://docs.nexalayer.net/en/playwright

## Running

```bash
npm start
```

## Important Notes

1. **Playwright-based**: Midscene.js uses Playwright/Puppeteer, so this follows the same proxy pattern as NexaLayer's Playwright examples.

2. **No captcha/fingerprint claims**: This example does not claim to solve captcas or provide advanced fingerprinting.

3. **Health-aware rotation**: The example checks NexaLayer's `/health` endpoint after errors and only rotates when the API recommends it (`consider_rotate` or `rotate_now`).

4. **Budget caps**: Always set spending limits on your NexaLayer API key before creating sessions.

## References

- Midscene.js: https://github.com/web-infra-dev/midscene
- Midscene Docs: https://midscenejs.com/
- NexaLayer Docs: https://docs.nexalayer.net/en/playwright
- NexaLayer API: https://docs.nexalayer.net/api-reference/openapi
