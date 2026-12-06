# Nanobrowser + NexaLayer

Demonstrates how to use NexaLayer proxy sessions with **Nanobrowser**.

This example shows:
- Creating a budget-capped NexaLayer session
- Generating configuration for Nanobrowser's proxy settings
- Using a local relay for authenticated SOCKS5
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
```

## Setup

1. Run this script to provision a NexaLayer session:

```bash
npm start
```

2. The script will output the NexaLayer SOCKS5 host, port, username, and password. Set up a local relay (e.g., gost, dante) that:
   - Listens on `127.0.0.1:1080` without authentication
   - Forwards to the NexaLayer upstream with the provided credentials

```bash
# Example: gost relay configuration
# Use the host, port, username, password from the script output
gost -L=:1080 -F="socks5://UPSTREAM_WITH_CREDENTIALS"
```

Refer to your relay tool's documentation for credential configuration syntax.

3. Configure Nanobrowser to use the local relay (check the latest Nanobrowser docs for the current method):
   - Extension settings
   - Launch flags
   - Environment variables

4. The session will remain active. Press Ctrl+C when done to clean up.

## Local SOCKS5 Relay

Chromium/Chrome often cannot authenticate to SOCKS5 proxies directly. The recommended approach is to run a local unauthenticated relay that forwards to NexaLayer's authenticated SOCKS5.

See the official documentation for similar patterns:
- https://docs.nexalayer.net/en/browser-use

## Important Notes

1. **Custom integration**: Nanobrowser's proxy configuration method depends on its current version. Check the repository for the latest API.

2. **Health-aware rotation**: The example checks NexaLayer's `/health` endpoint after errors and only rotates when the API recommends it (`consider_rotate` or `rotate_now`).

3. **Budget caps**: Always set spending limits on your NexaLayer API key before creating sessions.

## Reporting Events

After 403/429 errors in Nanobrowser, you can call the helper functions:

```javascript
import { reportEvent, checkHealthAndRotate } from './index.mjs';

await reportEvent(sessionId, 'http_error');
const shouldRotate = await checkHealthAndRotate(sessionId);
if (shouldRotate) {
  // Create a new session
}
```

## References

- Nanobrowser: https://github.com/nanobrowser/nanobrowser
- NexaLayer Docs: https://docs.nexalayer.net
- NexaLayer API: https://docs.nexalayer.net/api-reference/openapi
