import random
import time
from typing import Dict, List, Any


class TelemetrySimulator:
    """
    Simulates real-time Prometheus infrastructure metrics and OpenTelemetry
    application telemetry for Kubernetes microservices. Supports fault injection.
    """

    def __init__(self):
        self.services = [
            "api-gateway",
            "order-service",
            "payment-service",
            "inventory-service",
            "auth-service",
            "notification-service",
        ]
        self.active_faults: Dict[str, Dict[str, Any]] = {}

    def inject_fault(self, service: str, fault_type: str, duration_seconds: int = 60) -> Dict[str, Any]:
        """
        Injects a failure scenario:
        - 'memory_leak': steadily escalates memory usage to 95%+
        - 'cpu_spike': pins CPU to 90%+ without corresponding traffic change
        - 'latency_burst': spikes P99 latency to 300ms+ and error rate to 5%+
        - 'pod_crash': simulates crashloop backoff
        """
        self.active_faults[service] = {
            "type": fault_type,
            "expires_at": time.time() + duration_seconds,
            "start_time": time.time(),
        }
        return {
            "status": "success",
            "message": f"Injected '{fault_type}' into {service} for {duration_seconds}s",
            "service": service,
            "fault_type": fault_type,
            "duration_seconds": duration_seconds,
        }

    def clear_faults(self) -> Dict[str, str]:
        self.active_faults.clear()
        return {"status": "success", "message": "All injected faults cleared"}

    def get_service_telemetry(self, service: str) -> Dict[str, float]:
        """Generates realistic telemetry observation for a given service."""
        now = time.time()
        fault = self.active_faults.get(service)

        # Base nominal telemetry
        cpu = random.gauss(42.0, 5.0)
        memory = random.gauss(58.0, 4.0)
        net_io = random.gauss(75.0, 10.0)
        request_rate = random.gauss(1200.0, 100.0)
        latency_p99 = random.gauss(32.0, 6.0)
        error_rate = max(0.0, random.gauss(0.04, 0.02))

        # Check for active faults
        if fault and now < fault["expires_at"]:
            f_type = fault["type"]
            elapsed = now - fault["start_time"]
            if f_type == "memory_leak":
                # Climb non-linearly
                leak_factor = min(35.0, elapsed * 0.8)
                memory = min(96.0, 65.0 + leak_factor + random.gauss(0, 1))
            elif f_type == "cpu_spike":
                cpu = min(98.0, 88.0 + random.gauss(4, 2))
            elif f_type == "latency_burst":
                latency_p99 = min(500.0, 280.0 + random.gauss(30, 10))
                error_rate = min(15.0, 4.5 + random.gauss(1.0, 0.5))
            elif f_type == "pod_crash":
                cpu = 0.5
                latency_p99 = 400.0
                error_rate = 100.0
        elif fault and now >= fault["expires_at"]:
            del self.active_faults[service]

        return {
            "cpu_usage_pct": round(max(0.0, min(100.0, cpu)), 2),
            "memory_usage_pct": round(max(0.0, min(100.0, memory)), 2),
            "network_io_mbps": round(max(0.0, net_io), 2),
            "request_rate_rps": round(max(0.0, request_rate), 1),
            "latency_p99_ms": round(max(1.0, latency_p99), 2),
            "error_rate_pct": round(max(0.0, min(100.0, error_rate)), 3),
        }

    def get_cluster_snapshot(self) -> Dict[str, Any]:
        """Returns snapshot across all microservices."""
        snapshot = {}
        for svc in self.services:
            snapshot[svc] = self.get_service_telemetry(svc)
        return snapshot
