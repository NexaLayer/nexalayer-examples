import "dotenv/config";
import { Server } from "proxy-chain";
import { chromium } from "playwright";

const BASE_URL = process.env.NEXALAYER_BASE_URL ?? "https://api.nexalayer.net/v1";
const API_KEY = process.env.NEXALAYER_API_KEY;
const PRODUCT_NO = process.env.NEXALAYER_PRODUCT_NO;
const PROVISIONING_MODE = process.env.NEXALAYER_PROVISIONING_MODE ?? "existing";
const TARGET_URL = process.env.NEXALAYER_TARGET_URL ?? "https://httpbin.org/ip";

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
    signal: AbortSignal.timeout(15000),
    redirect: "error",
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(`API request failed (HTTP ${res.status})`);
  }
  return json.data ?? json;
}

async function pickDynamicProduct() {
  if (PRODUCT_NO) return PRODUCT_NO;
  const products = await api("GET", "/products?type=dynamic");
  const product = (products.items ?? []).find((item) => item.product_no);
  if (!product) throw new Error("No dynamic product available");
  return product.product_no;
}

async function waitForActive(sessionId) {
  for (let i = 0; i < 60; i += 1) {
    const session = await api("GET", `/sessions/${sessionId}`);
    if (session.status === "active") return session;
    if (session.status === "failed" || session.status === "error") {
      throw new Error("Session failed");
    }
    await sleep(2000);
  }
  throw new Error("Session did not become active within 120s");
}

function makeRelay(proxy) {
  if (proxy?.protocol !== "socks5" || !proxy.host || !proxy.port ||
      !proxy.username || !proxy.password) throw new Error("Missing SOCKS5 credentials");
  const host = proxy.host.includes(":") ? `[${proxy.host}]` : proxy.host;
  const upstream = new URL(`socks5h://${host}:${proxy.port}`);
  upstream.username = proxy.username;
  upstream.password = proxy.password;
  return new Server({
    host: "127.0.0.1", port: 0,
    prepareRequestFunction: () => ({ upstreamProxyUrl: upstream.href }),
  });
}

let relay;
let sessionId;
let browser;
let event = {
  event_type: "success",
  status_code: 200,
  target_host: new URL(TARGET_URL).hostname,
};

try {
  const productNo = await pickDynamicProduct();
  const created = await api(
    "POST",
    "/sessions",
    {
      session_type: "dynamic",
      product_no: productNo,
      provisioning_mode: PROVISIONING_MODE,
      quantity: 1,
      protocol: "socks5",
      rotation_mode: "on_demand",
    },
    { "Idempotency-Key": `playwright-${Date.now()}` },
  );
  sessionId = created.session_id;
  if (!sessionId) throw new Error("No session ID returned");

  await waitForActive(sessionId);
  const session = await api("GET", `/sessions/${sessionId}?include_credentials=true`);
  relay = makeRelay(session.proxy);
  await relay.listen();

  browser = await chromium.launch({
    headless: true,
    proxy: { server: `http://127.0.0.1:${relay.port}` },
  });
  const page = await browser.newPage();
  const response = await page.goto(TARGET_URL, {
    waitUntil: "domcontentloaded",
    timeout: 30000,
  });
  event.status_code = response?.status() ?? 0;
  event.event_type = response?.ok() ? "success" : "http_error";
  console.log("Page HTTP status:", event.status_code);
} catch (error) {
  event = {
    event_type: String(error?.message ?? error).toLowerCase().includes("timeout")
      ? "timeout"
      : "http_error",
    status_code: 0,
    target_host: new URL(TARGET_URL).hostname,
  };
  const message = error.message ?? "";
  if (/^API request failed|^Missing SOCKS5|^Session failed|^Session did not/.test(message)) throw error;
  throw new Error("Session run failed. Check Chromium installation, relay and target access.");
} finally {
  await browser?.close().catch(() => {});
  await relay?.close(true).catch(() => {});
  if (sessionId) {
    try {
      await api("POST", `/sessions/${sessionId}/report-event`, event);
    } catch (error) {
      console.error("telemetry failed:", error.message);
    }
    try {
      const health = await api("GET", `/sessions/${sessionId}/health`);
      console.log("Health received:", Boolean(health));
    } catch (error) {
      console.error("health query failed:", error.message);
    }
    try {
      const terminated = await api("DELETE", `/sessions/${sessionId}`);
      console.log("Session terminated:", Boolean(terminated));
    } catch (error) {
      console.error("terminate failed:", error.message);
      throw error;
    }
  }
}
