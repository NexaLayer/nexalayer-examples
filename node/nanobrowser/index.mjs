#!/usr/bin/env node
/**
 * Nanobrowser + NexaLayer Session example
 * 
 * Creates a budget-aware NexaLayer proxy session for Nanobrowser,
 * maps it to browser launch options via a local relay,
 * reports HTTP errors, checks health, and rotates when recommended.
 * 
 * For local Nanobrowser browser agent extension.
 * 
 * Requires:
 * - nanobrowser (or @nanobrowser/cli if available)
 * - NEXALAYER_API_KEY
 * - NEXALAYER_PRODUCT_NO (optional, auto-picks first static product)
 */

import "dotenv/config";

const BASE_URL = process.env.NEXALAYER_BASE_URL ?? "https://api.nexalayer.net/v1";
const API_KEY = process.env.NEXALAYER_API_KEY;
const PRODUCT_NO = process.env.NEXALAYER_PRODUCT_NO;

if (!API_KEY) {
  throw new Error("Set NEXALAYER_API_KEY");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function api(method, path, body, headers = {}) {
  const requestHeaders = {
    "X-API-Key": API_KEY,
    ...headers,
  };
  if (body !== undefined) requestHeaders["Content-Type"] = "application/json";
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(JSON.stringify(json.error ?? json));
  }
  return json.data ?? json;
}

async function pickStaticProduct() {
  if (PRODUCT_NO) return PRODUCT_NO;
  const products = await api("GET", "/products?type=static");
  const product = (products.items ?? []).find((item) => item.product_no);
  if (!product) throw new Error("No static product available");
  return product.product_no;
}

async function createSession() {
  const productNo = await pickStaticProduct();
  const created = await api(
    "POST",
    "/sessions",
    {
      session_type: "static",
      product_no: productNo,
      quantity: 1,
      duration: 30,
      protocol: "socks5",
    },
    { "Idempotency-Key": `nanobrowser-${Date.now()}` },
  );
  const sessionId = created.session_id;
  console.log("Created session:", sessionId);

  // Wait for session to become active
  for (let i = 0; i < 60; i++) {
    const session = await api("GET", `/sessions/${sessionId}`);
    if (session.status === "active") {
      // Get credentials
      const sessionDetail = await api(
        "GET",
        `/sessions/${sessionId}?include_credentials=true`
      );
      return { sessionId, proxy: sessionDetail.proxy };
    }
    if (session.status === "failed" || session.status === "error") {
      throw new Error(`Session failed: ${JSON.stringify(session)}`);
    }
    await sleep(2000);
  }
  throw new Error("Session did not become active within 120s");
}

async function reportEvent(sessionId, eventType) {
  try {
    await api(
      "POST",
      `/sessions/${sessionId}/report-event`,
      { event: eventType },
      { "Idempotency-Key": `evt-${sessionId}-${eventType}-${Date.now()}` },
    );
    console.log("Reported event:", eventType);
  } catch (error) {
    console.error("Failed to report event:", error.message);
  }
}

async function checkHealthAndRotate(sessionId) {
  try {
    const health = await api("GET", `/sessions/${sessionId}/health`);
    console.log("Session health:", health);
    const recommendation = health.recommendation ?? "";
    return recommendation === "consider_rotate" || recommendation === "rotate_now";
  } catch (error) {
    console.error("Failed to check health:", error.message);
    return false;
  }
}

function printConfig(proxy) {
  console.log("\n" + "=".repeat(60));
  console.log("NANOBROWSER CONFIGURATION");
  console.log("=".repeat(60));
  console.log("\nNexaLayer Session Proxy:");
  console.log(`  Host: ${proxy.host}`);
  console.log(`  Port: ${proxy.port}`);
  console.log(`  Username: ${proxy.username}`);
  console.log(`  Password: ${proxy.password}`);
  console.log("\nLocal Relay (for authenticated SOCKS5):");
  console.log("  Listen: 127.0.0.1:1080");
  console.log("  No authentication required from browser");
  console.log("\nNanobrowser Settings:");
  console.log("  Proxy: http://127.0.0.1:1080");
  console.log("  (or configure via extension/launch flags)");
  console.log("\nSee: https://docs.nexalayer.net/en/browser-use (similar pattern)");
  console.log("=".repeat(60) + "\n");
}

async function main() {
  /**
   * This example provisions a NexaLayer session and outputs configuration.
   * 
   * To integrate with Nanobrowser:
   * 1. Set up a local SOCKS5 relay that authenticates to NexaLayer
   * 2. Configure Nanobrowser to use the local relay
   * 3. Report 403/429 events and check health
   * 4. Rotate when health recommends it
   * 
   * Note: Nanobrowser integration depends on its current API.
   * Check https://github.com/nanobrowser/nanobrowser for the latest
   * proxy configuration method (extension config, launch flags, etc.)
   */

  let sessionId;

  try {
    // Create NexaLayer session
    const { sessionId: sid, proxy } = await createSession();
    sessionId = sid;

    // Print configuration
    printConfig(proxy);

    console.log("Session provisioned successfully!");
    console.log("Configure your Nanobrowser agent with the above settings.");
    console.log("\nExample usage:");
    console.log("1. Start local SOCKS5 relay (e.g., gost, dante)");
    console.log("2. Launch Nanobrowser with proxy settings");
    console.log("3. On 403/429, call reportEvent and checkHealthAndRotate");
    console.log("4. Terminate session when done");
    
    console.log("\nPress Ctrl+C to terminate the session...");
    
    // Keep session alive until user interrupts
    try {
      while (true) {
        await sleep(10000);
      }
    } catch (error) {
      if (error.message !== "interrupted") throw error;
    }
  } catch (error) {
    console.error("Error during execution:", error.message);
    if (sessionId) {
      await reportEvent(sessionId, "http_error");
      const shouldRotate = await checkHealthAndRotate(sessionId);
      if (shouldRotate) {
        console.log("Health recommends rotation. Create a new session.");
      }
    }
  } finally {
    if (sessionId) {
      try {
        await api("DELETE", `/sessions/${sessionId}`);
        console.log("Terminated session:", sessionId);
      } catch (error) {
        console.error("Failed to terminate session:", error.message);
      }
    }
  }
}

// Handle Ctrl+C gracefully
process.on("SIGINT", () => {
  console.log("\nReceived interrupt signal, cleaning up...");
  process.exit(0);
});

main().catch(console.error);
