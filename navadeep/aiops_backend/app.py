from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, List, Optional
import uvicorn
import time

from isolation_forest import IsolationForestDetector
from k8s_correlator import KubernetesCorrelator
from telemetry_simulator import TelemetrySimulator

app = FastAPI(
    title="AIOps Sentinel - Kubernetes Anomaly Detection Engine",
    description="Unsupervised Isolation Forest anomaly detection for Kubernetes microservices telemetry (Prometheus + OpenTelemetry)",
    version="2.0.0",
)

# Enable CORS for local Vite dashboard
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Core Services
detector = IsolationForestDetector(contamination=0.05, n_estimators=150)
correlator = KubernetesCorrelator()
simulator = TelemetrySimulator()


class MetricSample(BaseModel):
    cpu_usage_pct: float
    memory_usage_pct: float
    network_io_mbps: float
    request_rate_rps: float
    latency_p99_ms: float
    error_rate_pct: float
    pod_name: Optional[str] = "order-service-5c6d7a-9lk1"


class FaultInjectionRequest(BaseModel):
    service: str
    fault_type: str  # 'memory_leak' | 'cpu_spike' | 'latency_burst' | 'pod_crash'
    duration_seconds: Optional[int] = 60


@app.get("/")
def root():
    return {
        "system": "AIOps Sentinel Anomaly Detection Framework",
        "status": "operational",
        "model": "Isolation Forest (scikit-learn)",
        "datasources": ["Prometheus", "OpenTelemetry Collector"],
        "endpoints": [
            "/api/health",
            "/api/telemetry/live",
            "/api/anomalies/detect-all",
            "/api/anomalies/detect",
            "/api/fault-inject",
            "/api/fault-clear",
            "/api/k8s/resources",
            "/api/k8s/topology",
        ],
    }


@app.get("/api/health")
def get_health():
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "components": {
            "isolation_forest_model": {
                "status": "ready",
                "trees": detector.n_estimators,
                "contamination": detector.contamination,
            },
            "prometheus_collector": {"status": "connected", "scrape_interval": "5s"},
            "opentelemetry_collector": {"status": "active", "protocols": ["gRPC", "HTTP"]},
            "kubernetes_api": {"status": "synced", "namespaces": ["production", "monitoring", "kube-system"]},
        },
    }


@app.get("/api/telemetry/live")
def get_live_telemetry():
    """Returns streaming snapshot of all microservice metrics."""
    return simulator.get_cluster_snapshot()


@app.get("/api/anomalies/detect-all")
def detect_all_services():
    """
    Performs real-time Isolation Forest evaluation across all microservices
    and returns correlated alerts if anomaly score exceeds threshold.
    """
    snapshot = simulator.get_cluster_snapshot()
    results = []

    for svc_name, metrics in snapshot.items():
        prediction = detector.predict_sample(metrics)
        if prediction["is_anomaly"]:
            correlated = correlator.correlate_anomaly(f"{svc_name}-pod-auto", prediction)
            results.append({
                "service": svc_name,
                "metrics": metrics,
                "prediction": prediction,
                "correlation": correlated,
            })

    return {
        "timestamp": time.time(),
        "total_services_evaluated": len(snapshot),
        "anomalies_detected": len(results),
        "anomalies": results,
    }


@app.post("/api/anomalies/detect")
def detect_custom_metric(sample: MetricSample):
    """Run Isolation Forest detection on an arbitrary telemetry observation."""
    metrics_dict = sample.dict(exclude={"pod_name"})
    prediction = detector.predict_sample(metrics_dict)
    correlation = None
    if sample.pod_name:
        correlation = correlator.correlate_anomaly(sample.pod_name, prediction)

    return {
        "prediction": prediction,
        "correlation": correlation,
    }


@app.post("/api/fault-inject")
def inject_fault(req: FaultInjectionRequest):
    """Simulate real failure patterns (memory leaks, latency spikes) for demo."""
    return simulator.inject_fault(req.service, req.fault_type, req.duration_seconds)


@app.post("/api/fault-clear")
def clear_faults():
    """Clear all active injected faults."""
    return simulator.clear_faults()


@app.get("/api/k8s/resources")
def get_k8s_resources():
    """Returns inventory of Kubernetes workloads."""
    return {
        "pods": list(correlator.pod_to_workload.keys()),
        "deployments": list({v["deployment"] for v in correlator.pod_to_workload.values()}),
        "nodes": ["k8s-worker-node-01", "k8s-worker-node-02", "k8s-worker-node-03"],
        "namespaces": ["production", "monitoring", "kube-system"],
    }


@app.get("/api/k8s/topology")
def get_topology():
    """Returns microservices dependency topology graph."""
    return {
        "nodes": [
            {"id": "api-gateway", "tier": "Ingress", "language": "Go"},
            {"id": "auth-service", "tier": "Security", "language": "Rust"},
            {"id": "order-service", "tier": "Commerce", "language": "Java/Spring"},
            {"id": "payment-service", "tier": "Payments", "language": "Node.js"},
            {"id": "inventory-service", "tier": "Catalog", "language": "Python/FastAPI"},
            {"id": "notification-service", "tier": "Events", "language": "Go"},
        ],
        "edges": [
            {"from": "api-gateway", "to": "auth-service"},
            {"from": "api-gateway", "to": "order-service"},
            {"from": "order-service", "to": "payment-service"},
            {"from": "order-service", "to": "inventory-service"},
            {"from": "order-service", "to": "notification-service"},
        ],
    }


if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
