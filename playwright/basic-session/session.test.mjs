import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { Server } from "proxy-chain";

for (const scenario of ["success", "missing", "launch", "timeout"]) {
  test(scenario, async (t) => {
    Object.assign(process.env, {
      NEXALAYER_API_KEY: "test",
      NEXALAYER_BASE_URL: "http://mock.invalid",
      NEXALAYER_PRODUCT_NO: "fixture",
      NEXALAYER_PROVISIONING_MODE: "existing",
      NEXALAYER_TARGET_URL: "http://owned.invalid",
    });
    const calls = [];
    let closed = false;
    let outcome;
    const close = t.mock.method(Server.prototype, "close");
    t.mock.method(globalThis, "fetch", async (url, options) => {
      const path = url.slice(process.env.NEXALAYER_BASE_URL.length);
      calls.push(options.method + " " + path);
      const data = { session_id: "fixture", status: "active" };
      if (path.endsWith("?include_credentials=true") && scenario !== "missing") {
        data.proxy = { protocol: "socks5", host: "127.0.0.1", port: 1, username: "dummy", password: "dummy" };
      }
      if (path.endsWith("/report-event")) outcome = JSON.parse(options.body).event_type;
      return Response.json({ data });
    });
    t.mock.method(chromium, "launch", async ({ proxy }) => {
      assert.deepEqual(Object.keys(proxy), ["server"]);
      assert.match(proxy.server, /^http:\/\/127\.0\.0\.1:[1-9]\d*$/);
      if (scenario === "launch") throw new Error("launch failed");
      return {
        newPage: async () => ({
          goto: async () => {
            if (scenario === "timeout") throw new Error("timeout");
            return { status: () => 200, ok: () => true };
          },
        }),
        close: async () => { closed = true; },
      };
    });
    const run = import("./index.mjs?" + scenario);
    if (scenario === "success") await run;
    else await assert.rejects(run, /Session run failed|Missing SOCKS5/);
    assert.equal(close.mock.callCount(), scenario === "missing" ? 0 : 1);
    assert.equal(closed, ["success", "timeout"].includes(scenario));
    assert.equal(outcome, ["success", "timeout"].includes(scenario) ? scenario : "http_error");
    assert.deepEqual(calls, [
      "POST /sessions", "GET /sessions/fixture", "GET /sessions/fixture?include_credentials=true",
      "POST /sessions/fixture/report-event", "GET /sessions/fixture/health", "DELETE /sessions/fixture",
    ]);
  });
}
