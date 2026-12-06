#!/usr/bin/env python3
"""
Browser Use + NexaLayer Session example

Creates a budget-aware NexaLayer proxy session for local Browser Use,
maps it to ProxySettings, reports HTTP errors, checks health, and rotates
when recommended. For local/open-source Browser Use only (not Browser Use Cloud).

Requires:
- browser-use (pip install browser-use)
- NEXALAYER_API_KEY
- NEXALAYER_PRODUCT_NO (optional, auto-picks first static product)
- LLM_MODEL environment variable for Browser Use
"""
import os
import time
import uuid

import requests

BASE_URL = os.getenv("NEXALAYER_BASE_URL", "https://api.nexalayer.net/v1")
API_KEY = os.getenv("NEXALAYER_API_KEY")
PRODUCT_NO = os.getenv("NEXALAYER_PRODUCT_NO")

if not API_KEY:
    raise RuntimeError("Set NEXALAYER_API_KEY")


def api(method, path, **kwargs):
    headers = kwargs.pop("headers", {})
    headers["X-API-Key"] = API_KEY
    if "json" in kwargs:
        headers["Content-Type"] = "application/json"
    res = requests.request(method, f"{BASE_URL}{path}", headers=headers, timeout=30, **kwargs)
    res.raise_for_status()
    body = res.json() if res.content else {}
    return body.get("data", body)


def pick_static_product():
    """Pick first available static product"""
    if PRODUCT_NO:
        return PRODUCT_NO
    products = api("GET", "/products?type=static")
    for item in products.get("items", []):
        if item.get("product_no"):
            return item["product_no"]
    raise RuntimeError("No static product available")


def create_session():
    """Create a NexaLayer session and wait for it to become active"""
    created = api(
        "POST",
        "/sessions",
        headers={"Idempotency-Key": f"browser-use-{uuid.uuid4()}"},
        json={
            "session_type": "static",
            "product_no": pick_static_product(),
            "quantity": 1,
            "duration": 30,
            "protocol": "socks5",
        },
    )
    session_id = created["session_id"]
    print(f"Created session: {session_id}")

    # Wait for session to become active
    for _ in range(60):
        session = api("GET", f"/sessions/{session_id}")
        if session.get("status") == "active":
            # Get credentials
            session_detail = api(
                "GET",
                f"/sessions/{session_id}",
                params={"include_credentials": "true"}
            )
            proxy = session_detail.get("proxy", {})
            return session_id, proxy
        if session.get("status") in {"failed", "error"}:
            raise RuntimeError(f"Session failed: {session}")
        time.sleep(2)
    raise TimeoutError("Session did not become active within 120s")


def report_event(session_id, event_type):
    """Report an event to NexaLayer"""
    try:
        api(
            "POST",
            f"/sessions/{session_id}/report-event",
            headers={"Idempotency-Key": f"evt-{session_id}-{event_type}-{int(time.time())}"},
            json={"event": event_type}
        )
        print(f"Reported event: {event_type}")
    except Exception as e:
        print(f"Failed to report event: {e}")


def check_health_and_rotate(session_id):
    """Check session health and return whether to rotate"""
    try:
        health = api("GET", f"/sessions/{session_id}/health")
        print(f"Session health: {health}")
        # Rotate if health recommends it (consider_rotate or rotate_now)
        recommendation = health.get("recommendation", "")
        return recommendation in {"consider_rotate", "rotate_now"}
    except Exception as e:
        print(f"Failed to check health: {e}")
        return False


def main():
    """
    Run a simple Browser Use task with NexaLayer proxy.
    
    Note: This example uses a local unauthenticated relay approach
    because Chromium often does not support authenticated SOCKS5 directly.
    
    See: https://docs.nexalayer.net/en/browser-use
    """
    # Import here so the example can be read without installing browser-use
    try:
        from browser_use import Agent, Browser
        from browser_use.browser.browser import BrowserConfig
        from langchain_openai import ChatOpenAI
    except ImportError:
        print("Error: browser-use not installed. Run: pip install browser-use langchain-openai")
        return

    session_id = None
    browser = None

    try:
        # Create NexaLayer session
        session_id, proxy = create_session()
        
        # For production use, set up a local SOCKS5 relay that authenticates to NexaLayer
        # and configure Browser Use to use the relay without authentication.
        # See: https://docs.nexalayer.net/en/browser-use
        # 
        # Example relay config (not shown here):
        # - Run a local SOCKS5 proxy on 127.0.0.1:1080
        # - Configure it to forward to NexaLayer's authenticated SOCKS5
        # - Point Browser Use at the local relay
        
        relay_port = os.getenv("NEXALAYER_RELAY_PORT", "1080")
        relay_server = f"http://127.0.0.1:{relay_port}"
        
        print(f"Note: Configure a local relay at {relay_server}")
        print(f"      Upstream: host={proxy.get('host')}, port={proxy.get('port')}, protocol=socks5")
        print(f"      Credentials: username={proxy.get('username')}, password=<redacted>")
        print("      See: https://docs.nexalayer.net/en/browser-use")
        
        # Create Browser Use browser with proxy settings
        browser_config = BrowserConfig(
            headless=True,
            disable_security=False,
            extra_chromium_args=[
                f"--proxy-server={relay_server}",
                "--proxy-bypass-list=<-loopback>",
            ],
        )
        
        browser = Browser(config=browser_config)
        
        # Create agent with simple task
        llm_model = os.getenv("LLM_MODEL", "gpt-4o")
        agent = Agent(
            task="Go to https://ipinfo.io/json and report the IP address and country.",
            llm=ChatOpenAI(model=llm_model),
            browser=browser,
        )
        
        # Run the agent
        print("Running Browser Use agent...")
        result = agent.run()
        print(f"Result: {result}")
        
    except Exception as e:
        print(f"Error during execution: {e}")
        if session_id:
            # Report error event
            report_event(session_id, "http_error")
            # Check if we should rotate
            should_rotate = check_health_and_rotate(session_id)
            if should_rotate:
                print("Health recommends rotation. In production, create a new session.")
    finally:
        # Cleanup
        if browser:
            try:
                browser.close()
            except Exception as e:
                print(f"Error closing browser: {e}")
        
        if session_id:
            try:
                api("DELETE", f"/sessions/{session_id}")
                print(f"Terminated session: {session_id}")
            except Exception as e:
                print(f"Failed to terminate session: {e}")


if __name__ == "__main__":
    main()
