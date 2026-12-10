#!/usr/bin/env python3
"""
Camoufox + NexaLayer SOCKS5 Session example.

- Standard launches use Firefox/Camoufox native RFC 1929 SOCKS5 auth directly.
- Persistent profiles (CAMOUFOX_PERSISTENT_CONTEXT=1) can point LOCAL_RELAY_URL
  at a local unauthenticated 127.0.0.1 loopback relay if your build hits
  NS_ERROR_CONNECTION_REFUSED with authenticated SOCKS5.

Docs: https://docs.nexalayer.net/en/camoufox
Spend caps: https://docs.nexalayer.net/en/budgets
"""

import os
import time
import uuid

import requests
from camoufox.sync_api import Camoufox
from dotenv import load_dotenv

load_dotenv()

BASE_URL = os.getenv("NEXALAYER_BASE_URL", "https://api.nexalayer.net/v1")
API_KEY = os.getenv("NEXALAYER_API_KEY")
PRODUCT_NO = os.getenv("NEXALAYER_PRODUCT_NO")
PERSISTENT_CONTEXT = os.getenv("CAMOUFOX_PERSISTENT_CONTEXT") == "1"
PROFILE_DIR = os.getenv("CAMOUFOX_PROFILE_DIR", "./camoufox-profile")
LOCAL_RELAY_URL = os.getenv("LOCAL_RELAY_URL", "").strip()

if not API_KEY:
    raise RuntimeError("Set NEXALAYER_API_KEY before running this example.")


def api(method, path, **kwargs):
    headers = kwargs.pop("headers", {})
    headers["X-API-Key"] = API_KEY
    if "json" in kwargs:
        headers["Content-Type"] = "application/json"
    res = requests.request(method, f"{BASE_URL}{path}", headers=headers, timeout=30, **kwargs)
    body = res.json() if res.content else {}
    if not res.ok or body.get("success") is False:
        code = (body.get("error") or {}).get("code", f"HTTP_{res.status_code}")
        if res.status_code == 402:
            raise RuntimeError(
                f"Stopped ({code}): check budget or balance before retrying with a new Idempotency-Key."
            )
        raise RuntimeError(f"API {method} {path} failed ({res.status_code} {code}): {body}")
    return body.get("data", body)


def pick_dynamic_product():
    if PRODUCT_NO:
        return PRODUCT_NO
    catalog = api("GET", "/products?type=dynamic&limit=10")
    for item in catalog.get("items", []):
        if item.get("product_no") and item.get("available") is not False:
            return item["product_no"]
    raise RuntimeError("No available dynamic product found.")


def create_and_activate_session():
    budget = api("GET", "/account/budget")
    print(
        "Budget checked:",
        {
            "key_limit_usd": budget.get("key_limit_usd"),
            "daily_limit_usd": budget.get("daily_limit_usd"),
            "paused": budget.get("paused"),
        },
    )

    created = api(
        "POST",
        "/sessions",
        headers={"Idempotency-Key": f"camoufox-{uuid.uuid4()}"},
        json={
            "session_type": "dynamic",
            "product_no": pick_dynamic_product(),
            "quantity": 0.25,
            "protocol": "socks5",
            "rotation_mode": "on_demand",
        },
    )
    session_id = created["session_id"]
    print(f"Created session: {session_id}")

    for _ in range(60):
        status = api("GET", f"/sessions/{session_id}")
        if status.get("status") == "active":
            detail = api("GET", f"/sessions/{session_id}", params={"include_credentials": "true"})
            return session_id, detail.get("proxy", {})
        if status.get("status") in {"failed", "error"}:
            raise RuntimeError(f"Session provisioning failed: {status.get('status')}")
        time.sleep(2)
    raise TimeoutError("Timed out waiting for session to become active.")


def main():
    session_id = None
    try:
        session_id, proxy = create_and_activate_session()

        if PERSISTENT_CONTEXT and LOCAL_RELAY_URL:
            # Workaround for persistent_context=True builds that hit NS_ERROR_CONNECTION_REFUSED
            # with direct authenticated SOCKS5: point Camoufox at an unauthenticated 127.0.0.1 relay.
            proxy_config = {"server": LOCAL_RELAY_URL}
        else:
            # Standard Firefox/Camoufox launch supports native RFC 1929 SOCKS5 auth directly.
            proxy_config = {
                "server": f"{proxy.get('protocol', 'socks5')}://{proxy['host']}:{proxy['port']}",
                "username": proxy["username"],
                "password": proxy["password"],
            }

        launch_kwargs = {
            "proxy": proxy_config,
            "geoip": True,
            "headless": True,
        }
        if PERSISTENT_CONTEXT:
            launch_kwargs["persistent_context"] = True
            launch_kwargs["user_data_dir"] = PROFILE_DIR

        with Camoufox(**launch_kwargs) as browser_or_context:
            page = browser_or_context.new_page()
            page.goto("https://httpbin.org/ip", wait_until="domcontentloaded", timeout=30000)
            print("Camoufox exit IP:", page.inner_text("body").strip())

        api(
            "POST",
            f"/sessions/{session_id}/report-event",
            headers={"Idempotency-Key": f"evt-{session_id}-{int(time.time())}"},
            json={"event_type": "success", "target": "https://httpbin.org/ip"},
        )
        health = api("GET", f"/sessions/{session_id}/health")
        print(
            "Session health:",
            {
                "health_score": health.get("health_score"),
                "recommendation": health.get("recommendation"),
            },
        )
    finally:
        if session_id:
            try:
                api("DELETE", f"/sessions/{session_id}")
                print(f"Terminated session: {session_id}")
            except Exception as err:
                print(f"Failed to terminate session: {err}")


if __name__ == "__main__":
    main()
