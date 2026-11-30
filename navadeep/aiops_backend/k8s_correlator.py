from typing import Dict, List, Any, Optional
from datetime import datetime


class KubernetesCorrelator:
    """
    Correlates telemetry anomalies detected by the Isolation Forest model
    with Kubernetes resources: Pods, Services, Deployments, Nodes, and Namespaces.
    Determines blast radius and root-cause candidates.
    """

    def __init__(self):
        # Known cluster topology mapping
        self.pod_to_workload = {
            "api-gateway-7f4b89-w2p9": {
                "deployment": "api-gateway",
                "service": "api-gateway",
                "node": "k8s-worker-node-01",
                "namespace": "production",
            },
            "order-service-5c6d7a-9lk1": {
                "deployment": "order-service",
                "service": "order-service",
                "node": "k8s-worker-node-02",
                "namespace": "production",
            },
            "payment-service-89f10b-3mq0": {
                "deployment": "payment-service",
                "service": "payment-service",
                "node": "k8s-worker-node-03",
                "namespace": "production",
            },
            "inventory-service-67bc1-v4t8": {
                "deployment": "inventory-service",
                "service": "inventory-service",
                "node": "k8s-worker-node-01",
                "namespace": "production",
            },
            "auth-service-2b9cd-11kl": {
                "deployment": "auth-service",
                "service": "auth-service",
                "node": "k8s-worker-node-01",
                "namespace": "production",
            },
            "notification-service-4a9f-8gh2": {
                "deployment": "notification-service",
                "service": "notification-service",
                "node": "k8s-worker-node-02",
                "namespace": "production",
            },
        }

    def correlate_anomaly(self, pod_name: str, detection_result: Dict[str, Any]) -> Dict[str, Any]:
        """
        Takes raw anomaly prediction and enriches it with Kubernetes context and blast radius.
        """
        k8s_meta = self.pod_to_workload.get(
            pod_name,
            {
                "deployment": pod_name.split("-")[0] if "-" in pod_name else pod_name,
                "service": pod_name.split("-")[0] if "-" in pod_name else pod_name,
                "node": "k8s-worker-node-01",
                "namespace": "production",
            },
        )

        root_cause_metric = detection_result.get("root_cause_metric", "unknown")
        severity = detection_result.get("severity", "medium")

        # Derive human-readable diagnosis
        diagnosis = self._generate_diagnosis(k8s_meta, root_cause_metric, detection_result.get("anomaly_score", 0))

        return {
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "pod_name": pod_name,
            "deployment": k8s_meta["deployment"],
            "service": k8s_meta["service"],
            "node": k8s_meta["node"],
            "namespace": k8s_meta["namespace"],
            "severity": severity,
            "anomaly_score": detection_result.get("anomaly_score", 0),
            "root_cause_metric": root_cause_metric,
            "diagnosis": diagnosis,
            "blast_radius": {
                "affected_pods_count": 1,
                "dependent_services": self._get_dependents(k8s_meta["service"]),
                "node_impact": f"Node {k8s_meta['node']} resource contention risk",
            },
            "recommended_actions": self._get_recommended_actions(root_cause_metric, k8s_meta),
        }

    def _generate_diagnosis(self, meta: Dict[str, str], metric: str, score: float) -> str:
        if metric == "memory_usage_pct":
            return f"Pod {meta['service']} exhibiting non-linear memory growth; probable container heap leak."
        elif metric == "latency_p99_ms":
            return f"Degraded response times on {meta['service']} (P99 breach); downstream dependency or DB bottleneck."
        elif metric == "cpu_usage_pct":
            return f"Abnormal CPU saturation on {meta['service']} on node {meta['node']}; check GC thread locking."
        elif metric == "error_rate_pct":
            return f"Spike in HTTP 5xx responses on {meta['service']}; cascading failure risk."
        return f"Multivariate divergence (iForest score: {score:.2f}) on {meta['service']}."

    def _get_dependents(self, service: str) -> List[str]:
        deps = {
            "api-gateway": ["order-service", "auth-service"],
            "order-service": ["payment-service", "inventory-service", "notification-service"],
            "payment-service": ["order-service"],
            "inventory-service": ["order-service"],
        }
        return deps.get(service, [])

    def _get_recommended_actions(self, metric: str, meta: Dict[str, str]) -> List[str]:
        actions = []
        if metric == "memory_usage_pct":
            actions.append(f"Inspect heap dump for {meta['pod'] if 'pod' in meta else meta['deployment']}")
            actions.append(f"Consider triggering graceful rolling restart: kubectl rollout restart deployment/{meta['deployment']}")
        elif metric == "latency_p99_ms":
            actions.append("Check OpenTelemetry distributed traces in Jaeger/Grafana for high-duration spans")
            actions.append(f"Inspect upstream dependencies of {meta['service']}")
        elif metric == "cpu_usage_pct":
            actions.append(f"Scale out horizontal pod autoscaler (HPA) or increase CPU request/limit")
        else:
            actions.append(f"Review container logs: kubectl logs -l app={meta['deployment']} --tail=100")
        return actions
