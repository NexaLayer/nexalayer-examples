# Browser Use + NexaLayer

Demonstrates how to use NexaLayer proxy sessions with **local/open-source Browser Use** (not Browser Use Cloud).

This example shows:
- Creating a budget-capped NexaLayer session
- Mapping it to Browser Use's proxy settings via a local relay
- Reporting HTTP errors (403/429) to NexaLayer
- Checking session health and rotating when recommended
- Proper cleanup

## Prerequisites

```bash
pip install browser-use langchain-openai requests
```

## Configuration

Create a `.env` file or export:

```bash
export NEXALAYER_API_KEY="your-api-key"
export NEXALAYER_PRODUCT_NO="your-product-no"  # Optional, auto-picks first static product
export LLM_MODEL="gpt-4o"  # Or your preferred OpenAI model
export OPENAI_API_KEY="your-openai-key"
```

## Local SOCKS5 Relay

Chromium/Chrome often cannot authenticate to SOCKS5 proxies directly. The recommended approach is to run a local unauthenticated relay that forwards to NexaLayer's authenticated SOCKS5.

See the official documentation:
- https://docs.nexalayer.net/en/browser-use

## Running

```bash
python main.py
```

## Important Notes

1. **Local Browser Use only**: This is for self-hosted Browser Use with your own browser, NOT for Browser Use Cloud's bundled proxy.

2. **No captcha/fingerprint claims**: This example does not claim to solve captchas or provide advanced fingerprinting.

3. **Health-aware rotation**: The example checks NexaLayer's `/health` endpoint after errors and only rotates when the API recommends it (`consider_rotate` or `rotate_now`).

4. **Budget caps**: Always set spending limits on your NexaLayer API key before creating sessions.

## References

- Browser Use: https://github.com/browser-use/browser-use
- NexaLayer Docs: https://docs.nexalayer.net/en/browser-use
- NexaLayer API: https://docs.nexalayer.net/api-reference/openapi
