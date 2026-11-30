import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from typing import List, Dict, Any, Tuple


class IsolationForestDetector:
    """
    Production-grade AIOps Anomaly Detector using Scikit-Learn Isolation Forest.
    Unsupervised algorithm suited for Kubernetes microservice telemetry where labeled
    ground-truth failure data is scarce or nonexistent.
    """

    def __init__(self, contamination: float = 0.05, n_estimators: int = 150, random_state: int = 42):
        self.contamination = contamination
        self.n_estimators = n_estimators
        self.random_state = random_state
        self.scaler = StandardScaler()
        self.model = IsolationForest(
            n_estimators=self.n_estimators,
            contamination=self.contamination,
            max_samples="auto",
            random_state=self.random_state,
            n_jobs=-1,
        )
        self.is_fitted = False
        self.feature_names = [
            "cpu_usage_pct",
            "memory_usage_pct",
            "network_io_mbps",
            "request_rate_rps",
            "latency_p99_ms",
            "error_rate_pct",
        ]

    def fit(self, X: np.ndarray) -> None:
        """Fit Isolation Forest on historical baseline telemetry matrix."""
        if len(X) < 10:
            # Generate warm-up baseline if cold start
            X = self._generate_synthetic_baseline(500)
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled)
        self.is_fitted = True

    def predict_sample(self, sample: Dict[str, float]) -> Dict[str, Any]:
        """
        Evaluate a single telemetry observation.
        Returns:
            - is_anomaly (bool)
            - anomaly_score (float 0.0 to 1.0, where > 0.65 indicates anomaly)
            - severity ('low' | 'medium' | 'high' | 'critical' | 'none')
            - root_cause_metric (metric with highest deviation from baseline)
        """
        if not self.is_fitted:
            # Auto warm-up model on initial invocation
            self.fit(self._generate_synthetic_baseline(300))

        vector = np.array([[sample.get(f, 0.0) for f in self.feature_names]])
        vector_scaled = self.scaler.transform(vector)

        # decision_function yields negative values for anomalies, positive for inliers
        raw_score = self.model.decision_function(vector_scaled)[0]
        # Normalize into [0, 1] range: higher score = higher abnormality
        normalized_score = float(np.clip(0.5 - (raw_score * 0.8), 0.0, 1.0))

        is_anomaly = normalized_score >= 0.62

        severity = "none"
        if normalized_score >= 0.85:
            severity = "critical"
        elif normalized_score >= 0.75:
            severity = "high"
        elif normalized_score >= 0.65:
            severity = "medium"
        elif normalized_score >= 0.60:
            severity = "low"

        # Determine top contributing feature deviation
        root_cause_metric = self._find_root_cause_metric(vector_scaled[0])

        return {
            "is_anomaly": is_anomaly,
            "anomaly_score": round(normalized_score, 4),
            "raw_decision_score": round(float(raw_score), 4),
            "severity": severity,
            "root_cause_metric": root_cause_metric,
            "metrics_evaluated": sample,
        }

    def _find_root_cause_metric(self, scaled_vector: np.ndarray) -> str:
        """Identifies which telemetry dimension exhibits largest absolute Z-score deviation."""
        max_idx = int(np.argmax(np.abs(scaled_vector)))
        return self.feature_names[max_idx]

    def _generate_synthetic_baseline(self, n_samples: int = 500) -> np.ndarray:
        """Creates typical healthy Kubernetes microservices telemetry distribution."""
        np.random.seed(self.random_state)
        cpu = np.random.normal(loc=45.0, scale=12.0, size=(n_samples, 1))
        mem = np.random.normal(loc=60.0, scale=8.0, size=(n_samples, 1))
        net = np.random.normal(loc=80.0, scale=25.0, size=(n_samples, 1))
        rps = np.random.normal(loc=1200.0, scale=300.0, size=(n_samples, 1))
        lat = np.random.normal(loc=35.0, scale=10.0, size=(n_samples, 1))
        err = np.random.exponential(scale=0.1, size=(n_samples, 1))

        matrix = np.hstack([cpu, mem, net, rps, lat, err])
        return np.clip(matrix, a_min=0.0, a_max=None)
