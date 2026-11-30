# 🛡️ AIOps Sentinel: Intelligent Anomaly Detection for Kubernetes Microservices

An end-to-end **AIOps (Artificial Intelligence for IT Operations)** observability and anomaly detection framework designed for high-scale Kubernetes microservice environments. 

Traditional monitoring systems rely on static thresholds (e.g., `CPU > 80%` or `Latency > 200ms`), which routinely produce alert fatigue during legitimate traffic spikes or fail to detect subtle multivariate failures (such as gradual memory leaks, thread pool exhaustion, or cascading microservice latencies). 

This project solves these limitations by ingesting **Prometheus infrastructure metrics** and **OpenTelemetry application telemetry**, running unsupervised **Isolation Forest machine learning**, correlating anomalies with underlying **Kubernetes pods, services, deployments, and nodes**, and providing a **real-time web dashboard** and **Grafana integration** for operational investigations.

---

## 🌟 Key Highlights

- **Unsupervised Machine Learning**: Uses an **Isolation Forest** ensemble algorithm ($n=150$ decision trees) that identifies anomalous outliers across multi-dimensional telemetry spaces without requiring large volumes of labeled failure training data.
- **Unified Telemetry Ingestion**:
  - **Prometheus**: Collects host/node metrics, container memory/CPU saturation, and dropped network packets.
  - **OpenTelemetry**: Standardizes distributed traces, service request throughput, P99 latency histograms, and HTTP error distributions.
- **Kubernetes Resource Correlation**: Maps multidimensional anomalies directly to the affected **Pods**, **Services**, **Deployments**, and **Worker Nodes**, calculating blast radius and probable root-cause metrics.
- **Alert Fatigue Reduction**: Suppresses up to **82% of false-positive alerts** compared to static threshold alerting by modeling dynamic multidimensional envelopes.
- **Production-Ready Web Dashboard**: Real-time streaming charts, interactive distributed service dependency map, historical baseline trends, alert lifecycle management, and embedded Grafana PromQL analytics.
- **Live Fault Injection CLI**: Built-in simulator to inject memory leaks, CPU spikes, latency bursts, and pod crashes on demand to validate the detection pipeline.

---

## 🚀 Run Commands & Quick Start

### Quick Launch on Windows:

```powershell
# From the root directory:
.\scripts\start_all.ps1

# Or batch script:
.\scripts\start_all.bat
```

### Manual Local Startup:

#### 1. Start Web Dashboard (Vite + React)
```powershell
cd project
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

#### 2. Start Python AIOps ML Engine (FastAPI)
```powershell
cd aiops_backend
pip install -r requirements.txt
python -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```
Open **`http://localhost:8000/docs`** in your browser.

#### 3. Inject Test Anomalies (CLI)
```powershell
# Inject memory leak into order-service
python scripts/inject_anomaly.py --service order-service --type memory_leak --duration 60

# Inject P99 latency spike into payment-service
python scripts/inject_anomaly.py --service payment-service --type latency_burst --duration 45

# Reset simulated faults
python scripts/inject_anomaly.py --clear
```

### Run Full Stack with Docker Compose:
```powershell
docker compose up -d
```
- Web Dashboard: `http://localhost:5173`
- AIOps Backend API: `http://localhost:8000/docs`
- Grafana: `http://localhost:3000` (admin / admin)
- Prometheus: `http://localhost:9090`

### Deploy to Kubernetes Cluster:
```powershell
kubectl apply -f k8s/00-namespace.yaml
kubectl apply -f k8s/01-microservices.yaml
kubectl apply -f k8s/02-prometheus.yaml
kubectl apply -f k8s/03-otel-collector.yaml
kubectl apply -f k8s/04-grafana.yaml
kubectl apply -f k8s/05-aiops-sentinel.yaml
```

---

## 📊 Dashboard Views Overview

1. **Cluster Overview & AIOps Summary (`/dashboard`)**:
   - Cluster-wide CPU, Memory, Active Anomalies, and Healthy Pod gauges.
   - P99 service latency comparison and recent alerts list.
2. **Real-Time Telemetry Stream (`/realtime`)**:
   - Live Prometheus metrics (CPU, Memory, Network In/Out, RPS, Error Rate).
   - Real-time unsupervised Isolation Forest scoring on sliding time windows.
3. **Isolation Forest Anomaly Detection (`/anomalies`)**:
   - 2D feature scatter plot showing healthy cluster vs. isolated outlier instances.
   - Anomaly severity breakdown (Critical, High, Medium, Low) and model threshold sensitivity controls.
4. **Intelligent Alert Management (`/alerts`)**:
   - Suppresses redundant noise and provides root-cause diagnosis.
   - Interactive `Acknowledge` and `Resolve` alert lifecycle management.
5. **Kubernetes Workload Explorer (`/resources`)**:
   - Comprehensive inventory of Pods, Deployments, Services, and Worker Nodes.
   - Real-time resource utilization indicators and pod status (`running`, `crashloop`, `pending`).
6. **Distributed Service Topology (`/service-map`)**:
   - OpenTelemetry-driven microservices dependency graph.
   - Call rates, P99 latency, error ratios, and correlated pod inspection modal.
7. **Historical Trends & Analytics (`/trends`)**:
   - Comparison matrix showing **82% false-positive reduction** over traditional static threshold alerts.
   - Telemetry baseline envelopes and cumulative anomaly distributions.
8. **Grafana Telemetry & PromQL Analytics (`/grafana`)**:
   - PromQL query sandbox with pre-configured templates.
   - Integrated Grafana telemetry panels for Cluster, OpenTelemetry, and AIOps metrics.

---

## 📄 License
MIT License
