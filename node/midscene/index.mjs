#!/usr/bin/env node
/**
 * Midscene.js + NexaLayer Session example
 * 
 * Creates a budget-aware NexaLayer proxy session for Midscene.js,
 * maps it to Playwright's proxy settings via a local relay,
 * reports HTTP errors, checks health, and rotates when recommended.
 * 
 * Midscene.js uses Playwright/Puppeteer, so this follows the
 * authenticated SOCKS5 pattern from NexaLayer's Playwright docs.
 * 
 * Requires:
 * - @midscene/web
 * - playwright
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
    { "Idempotency-Key": `midscene-${Date.now()}` },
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

async function main() {
  // Import Playwright and Midscene
  let chromium, PageAgent;
  try {
    const playwrightModule = await import("playwright");
    chromium = playwrightModule.chromium;
    const midsceneModule = await import("@midscene/web");
    PageAgent = midsceneModule.PageAgent;
  } catch (error) {
    console.error("Error: @midscene/web or playwright not installed");
    console.error("Run: npm install @midscene/web playwright");
    return;
  }

  let sessionId;
  let browser;

  try {
    // Create NexaLayer session
    const { sessionId: sid, proxy } = await createSession();
    sessionId = sid;

    // For production use, set up a local SOCKS5 relay that authenticates to NexaLayer
    // and configure Playwright to use the relay without authentication.
    // See: https://docs.nexalayer.net/en/playwright
    const relayPort = process.env.NEXALAYER_RELAY_PORT ?? "1080";
    const relayServer = `http://127.0.0.1:${relayPort}`;

    console.log(`Note: Configure a local relay at ${relayServer}`);
    console.log(`      Upstream: host=${proxy.host}, port=${proxy.port}, protocol=socks5`);
    console.log(`      Credentials: username=${proxy.username}, password=<redacted>`);
    console.log("      See: https://docs.nexalayer.net/en/playwright");

    // Launch browser with proxy
    browser = await chromium.launch({
      headless: true,
      proxy: { server: relayServer },
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    // Create Midscene PageAgent
    const agent = new PageAgent(page, {
      // Midscene configuration options
    });

    // Simple task: visit ipinfo.io
    console.log("Navigating to https://ipinfo.io/json...");
    const response = await page.goto("https://ipinfo.io/json", {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    if (response && response.ok()) {
      const content = await page.content();
      console.log("Success! Page loaded.");
      console.log(content.substring(0, 200));
      
      // Example Midscene AI operation (if you have a task)
      // const result = await agent.aiAction('Find the IP address');
      // console.log('AI result:', result);
    } else {
      console.log("HTTP error:", response?.status());
      await reportEvent(sessionId, "http_error");
      const shouldRotate = await checkHealthAndRotate(sessionId);
      if (shouldRotate) {
        console.log("Health recommends rotation. In production, create a new session.");
      }
    }
  } catch (error) {
    console.error("Error during execution:", error.message);
    if (sessionId) {
      await reportEvent(sessionId, "http_error");
      const shouldRotate = await checkHealthAndRotate(sessionId);
      if (shouldRotate) {
        console.log("Health recommends rotation. In production, create a new session.");
      }
    }
  } finally {
    // Cleanup
    if (browser) {
      try {
        await browser.close();
      } catch (error) {
        console.error("Error closing browser:", error.message);
      }
    }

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

main().catch(console.error);
