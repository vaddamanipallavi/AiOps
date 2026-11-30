"""
AIOps Sentinel - CLI Anomaly Injector Script
Usage:
    python scripts/inject_anomaly.py --service order-service --type memory_leak --duration 60
    python scripts/inject_anomaly.py --service payment-service --type latency_burst --duration 45
    python scripts/inject_anomaly.py --service api-gateway --type cpu_spike --duration 30
    python scripts/inject_anomaly.py --clear
"""

import argparse
import sys
import requests

API_URL = "http://localhost:8000"


def main():
    parser = argparse.ArgumentParser(description="Inject test anomalies into AIOps Sentinel telemetry simulator")
    parser.add_argument("--service", type=str, default="order-service", help="Target microservice name")
    parser.add_argument(
        "--type",
        type=str,
        default="memory_leak",
        choices=["memory_leak", "cpu_spike", "latency_burst", "pod_crash"],
        help="Failure fault scenario type",
    )
    parser.add_argument("--duration", type=int, default=60, help="Fault duration in seconds")
    parser.add_argument("--clear", action="store_true", help="Clear all currently active faults")
    parser.add_argument("--url", type=str, default=API_URL, help="AIOps backend base URL")

    args = parser.parse_args()

    if args.clear:
        try:
            res = requests.post(f"{args.url}/api/fault-clear", timeout=5)
            print(f"[OK] {res.json().get('message', 'Cleared faults')}")
        except Exception as e:
            print(f"[Error] Failed to connect to AIOps backend at {args.url}: {e}")
            sys.exit(1)
        return

    payload = {
        "service": args.service,
        "fault_type": args.type,
        "duration_seconds": args.duration,
    }

    try:
        print(f"[*] Injecting fault '{args.type}' into service '{args.service}' for {args.duration}s...")
        res = requests.post(f"{args.url}/api/fault-inject", json=payload, timeout=5)
        if res.status_code == 200:
            print(f"[SUCCESS] {res.json()}")
            print("[*] Observe live Isolation Forest detection on the Web Dashboard:")
            print("    -> Real-Time Monitoring: http://localhost:5173")
            print("    -> Anomaly Detection View: http://localhost:5173")
            print("    -> Service Map: http://localhost:5173")
        else:
            print(f"[FAILED] HTTP {res.status_code}: {res.text}")
    except Exception as e:
        print(f"[Error] Could not reach {args.url}: {e}")
        print("Tip: Make sure the backend is running (`uvicorn app:app --port 8000` in aiops_backend)")


if __name__ == "__main__":
    main()
