#!/usr/bin/env node
/**
 * Puppeteer Proxy Server + NexaLayer SOCKS5 local relay example.
 *
 * Docs: https://docs.nexalayer.net/en/puppeteer
 * Spend caps: https://docs.nexalayer.net/en/budgets
 */

import "dotenv/config";
import puppeteer from "puppeteer";
import { anonymizeProxy, closeAnonymizedProxy } from "proxy-chain";

const BASE_URL = process.env.NEXALAYER_BASE_URL ?? "https://api.nexalayer.net/v1";
const API_KEY = process.env.NEXALAYER_API_KEY;
const PRODUCT_NO = process.env.NEXALAYER_PRODUCT_NO;
const USE_CONTEXT = process.env.PUPPETEER_USE_CONTEXT === "1";

if (!API_KEY) {
  throw new Error("Set NEXALAYER_API_KEY before running this example.");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function api(method, path, body, headers = {}) {
  const requestHeaders = { "X-API-Key": API_KEY, ...headers };
  if (body !== undefined) requestHeaders["Content-Type"] = "application/json";
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    const code = json?.error?.code ?? `HTTP_${res.status}`;
    if (res.status === 402) {
      throw new Error(`Stopped (${code}): check budget or balance before retrying with a new Idempotency-Key.`);
    }
    throw new Error(`API ${method} ${path} failed (${res.status} ${code}): ${JSON.stringify(json.error ?? json)}`);
  }
  return json.data ?? json;
}

async function pickDynamicProduct() {
  if (PRODUCT_NO) return PRODUCT_NO;
  const catalog = await api("GET", "/products?type=dynamic&limit=10");
  const item = (catalog.items ?? []).find((p) => p.product_no && p.available !== false);
  if (!item) throw new Error("No available dynamic product found.");
  return item.product_no;
}

async function createAndActivateSession() {
  const budget = await api("GET", "/account/budget");
  console.log("Budget checked:", {
    key_limit_usd: budget.key_limit_usd,
    daily_limit_usd: budget.daily_limit_usd,
    paused: budget.paused,
  });

  const productNo = await pickDynamicProduct();
  const created = await api(
    "POST",
    "/sessions",
    {
      session_type: "dynamic",
      product_no: productNo,
      quantity: 0.25,
      protocol: "socks5",
      rotation_mode: "on_demand",
    },
    { "Idempotency-Key": `puppeteer-${Date.now()}` },
  );
  const sessionId = created.session_id;
  console.log("Created session:", sessionId);

  for (let i = 0; i < 60; i++) {
    const status = await api("GET", `/sessions/${sessionId}`);
    if (status.status === "active") {
      const detail = await api("GET", `/sessions/${sessionId}?include_credentials=true`);
      return { sessionId, proxy: detail.proxy };
    }
    if (status.status === "failed" || status.status === "error") {
      throw new Error(`Session provisioning failed: ${status.status}`);
    }
    await sleep(2000);
  }
  throw new Error("Timed out waiting for session to become active.");
}

function buildUpstreamUrl(proxy) {
  const url = new URL(`${proxy.protocol || "socks5"}://${proxy.host}:${proxy.port}`);
  if (proxy.username) url.username = proxy.username;
  if (proxy.password) url.password = proxy.password;
  return url.toString();
}

async function main() {
  let sessionId = null;
  let localRelay = null;
  let browser = null;

  // Guard against container ALL_PROXY=socks5h:// breaking Chromium with ERR_EMPTY_RESPONSE.
  const childEnv = { ...process.env };
  delete childEnv.ALL_PROXY;
  delete childEnv.all_proxy;

  try {
    const active = await createAndActivateSession();
    sessionId = active.sessionId;

    // Bridge authenticated upstream SOCKS5 through an unauthenticated 127.0.0.1 relay.
    localRelay = await anonymizeProxy(buildUpstreamUrl(active.proxy));

    if (USE_CONTEXT) {
      browser = await puppeteer.launch({ headless: true, env: childEnv });
      const context = await browser.createBrowserContext({ proxyServer: localRelay });
      const page = await context.newPage();
      // Never call page.authenticate() for a SOCKS5 session.
      await page.goto("https://httpbin.org/ip", { waitUntil: "domcontentloaded", timeout: 30000 });
      console.log("Isolated context exit IP:", (await page.evaluate(() => document.body.innerText)).trim());
      await context.close();
    } else {
      browser = await puppeteer.launch({
        headless: true,
        env: childEnv,
        args: [`--proxy-server=${localRelay}`],
      });
      const page = await browser.newPage();
      await page.goto("https://httpbin.org/ip", { waitUntil: "domcontentloaded", timeout: 30000 });
      console.log("Exit IP:", (await page.evaluate(() => document.body.innerText)).trim());
    }

    await api(
      "POST",
      `/sessions/${sessionId}/report-event`,
      { event_type: "success", target: "https://httpbin.org/ip" },
      { "Idempotency-Key": `evt-${sessionId}-${Date.now()}` },
    );
    const health = await api("GET", `/sessions/${sessionId}/health`);
    console.log("Session health:", {
      health_score: health.health_score,
      recommendation: health.recommendation,
    });
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (localRelay) await closeAnonymizedProxy(localRelay, true).catch(() => {});
    if (sessionId) {
      await api("DELETE", `/sessions/${sessionId}`).catch((err) => {
        console.error("Failed to terminate session:", err.message);
      });
      console.log("Terminated session:", sessionId);
    }
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
