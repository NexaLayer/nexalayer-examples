#!/usr/bin/env python3
"""
Skyvern Self-Hosted + NexaLayer Session example

Provisions a budget-aware NexaLayer proxy session for SELF-HOSTED Skyvern,
generates configuration for the local relay, reports HTTP errors, checks health,
and rotates when recommended.

For SELF-HOSTED Skyvern only. Skyvern Cloud already has proxy infrastructure.

Requires:
- NEXALAYER_API_KEY
- NEXALAYER_PRODUCT_NO (optional, auto-picks first static product)

This script provisions a session and outputs the configuration.
Point your self-hosted Skyvern browser settings at the local relay address.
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


def provision_session():
    """Create a NexaLayer session and wait for it to become active"""
    created = api(
        "POST",
        "/sessions",
        headers={"Idempotency-Key": f"skyvern-{uuid.uuid4()}"},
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
        recommendation = health.get("recommendation", "")
        return recommendation in {"consider_rotate", "rotate_now"}
    except Exception as e:
        print(f"Failed to check health: {e}")
        return False


def print_relay_config(proxy):
    """Print configuration for local SOCKS5 relay"""
    print("\n" + "="*60)
    print("LOCAL RELAY CONFIGURATION")
    print("="*60)
    print(f"\nUpstream SOCKS5 (NexaLayer):")
    print(f"  Host: {proxy.get('host')}")
    print(f"  Port: {proxy.get('port')}")
    print(f"  Username: {proxy.get('username')}")
    print(f"  Password: {proxy.get('password')}")
    print(f"\nLocal Relay:")
    print(f"  Listen: 127.0.0.1:1080")
    print(f"  No authentication required from Skyvern")
    print(f"\nSkyvern Browser Config:")
    print(f"  Proxy: http://127.0.0.1:1080")
    print("\nSee: https://docs.nexalayer.net/en/browser-use (similar pattern)")
    print("="*60 + "\n")


def main():
    """
    Provision a NexaLayer session for self-hosted Skyvern.
    
    This script creates the session and outputs the configuration.
    You need to:
    1. Set up a local SOCKS5 relay (e.g., using gost, dante, or similar)
    2. Configure the relay to authenticate to NexaLayer
    3. Point Skyvern's browser settings at the local relay
    """
    session_id = None

    try:
        # Provision NexaLayer session
        session_id, proxy = provision_session()
        
        # Print configuration
        print_relay_config(proxy)
        
        # Save session ID to file for later reference
        with open(".nexalayer_session", "w") as f:
            f.write(session_id)
        
        print(f"Session ID saved to .nexalayer_session")
        print(f"Session will remain active for 30 minutes.")
        print(f"\nTo check health: python -c \"from main import check_health_and_rotate; check_health_and_rotate('{session_id}')\"")
        print(f"To report error: python -c \"from main import report_event; report_event('{session_id}', 'http_error')\"")
        print(f"\nPress Ctrl+C when done to terminate the session.")
        
        # Keep alive until user interrupts
        try:
            while True:
                time.sleep(10)
        except KeyboardInterrupt:
            print("\nTerminating session...")
            
    except Exception as e:
        print(f"Error: {e}")
        if session_id:
            report_event(session_id, "http_error")
            should_rotate = check_health_and_rotate(session_id)
            if should_rotate:
                print("Health recommends rotation. Create a new session.")
    finally:
        if session_id:
            try:
                api("DELETE", f"/sessions/{session_id}")
                print(f"Terminated session: {session_id}")
                # Clean up session file
                if os.path.exists(".nexalayer_session"):
                    os.remove(".nexalayer_session")
            except Exception as e:
                print(f"Failed to terminate session: {e}")


if __name__ == "__main__":
    main()
