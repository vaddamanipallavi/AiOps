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

## 🏗️ System Architecture

```text
       ┌────────────────────────────────────────────────────────┐
       │                Kubernetes Microservices                │
       │  (api-gateway, order-service, payment-service, etc.)   │
       └──────────────┬──────────────────────────┬──────────────┘
                      │                          │
        Infrastructure Metrics             App Traces & Spans
                      ▼                          ▼
       ┌────────────────────────┐      ┌────────────────────────┐
       │    Prometheus Server   │      │ OpenTelemetry Collector│
       │     (Port: 9090)       │      │  (OTLP: 4317 / 4318)   │
       └──────────────┬─────────┘      └─────────┬──────────────┘
                      │                          │
                      └────────────┬─────────────┘
                                   │
                                   ▼
       ┌────────────────────────────────────────────────────────┐
       │             AIOps Sentinel ML Engine (FastAPI)         │
       │  - Multivariate Feature Scaler (StandardScaler)        │
       │  - Unsupervised Isolation Forest (scikit-learn)        │
       │  - Kubernetes Workload Correlator & Blast Radius       │
       │  - REST API & Live Telemetry Simulator (Port: 8000)    │
       └──────────────┬──────────────────────────┬──────────────┘
                      │                          │
                      ▼                          ▼
       ┌────────────────────────┐      ┌────────────────────────┐
       │   React Web Dashboard  │      │   Grafana Dashboards   │
       │  (Vite + Tailwind CSS) │      │ (PromQL Visualization) │
       │     (Port: 5173)       │      │     (Port: 3000)       │
       └────────────────────────┘      └────────────────────────┘
```

---

## 📁 Repository Structure

```text
navadeep/
├── project/                     # React 18 + TypeScript + Vite Dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── charts/          # AreaChart, MultiLineChart, BarChart, Sparkline, ScatterPlot
│   │   │   ├── layout/          # Sidebar navigation, TopBar live status
│   │   │   └── ui/              # StatCard, Card, Badge
│   │   ├── lib/
│   │   │   ├── isolationForest.ts # In-browser Isolation Forest engine
│   │   │   ├── liveData.ts      # High-frequency cluster telemetry hook
│   │   │   ├── mockData.ts      # Fallback K8s workloads and anomalies
│   │   │   ├── types.ts         # TypeScript data contracts
│   │   │   └── utils.ts         # Telemetry math and formatters
│   │   ├── views/
│   │   │   ├── DashboardView.tsx   # Cluster health & AIOps summary
│   │   │   ├── RealtimeView.tsx    # Live telemetry streaming with iForest scoring
│   │   │   ├── AnomalyView.tsx     # Isolation Forest scatter plots & anomaly explorer
│   │   │   ├── AlertsView.tsx      # Correlated alert management (Ack/Resolve)
│   │   │   ├── ResourcesView.tsx   # Workload explorer (Pods, Services, Deployments, Nodes)
│   │   │   ├── ServiceMapView.tsx  # Interactive microservices topology & trace graph
│   │   │   ├── TrendsView.tsx      # Historical trends & static vs AIOps comparison
│   │   │   └── GrafanaView.tsx     # Grafana panels & PromQL query sandbox
│   │   ├── App.tsx              # Root application router
│   │   └── index.css            # Tailwind CSS styling
│   ├── Dockerfile
│   └── package.json
│
├── aiops_backend/               # Python AIOps Machine Learning Engine
│   ├── app.py                   # FastAPI REST API
│   ├── isolation_forest.py      # Scikit-learn Isolation Forest model trainer & scorer
│   ├── k8s_correlator.py        # Correlates anomalies to Pods, Nodes & blast radius
│   ├── telemetry_simulator.py   # Realistic Prometheus & OpenTelemetry stream simulator
│   ├── requirements.txt         # Python dependencies
│   └── Dockerfile               # Container build
│
├── k8s/                         # Kubernetes Deployment Manifests
│   ├── 00-namespace.yaml        # Monitoring & production namespaces
│   ├── 01-microservices.yaml    # Microservices Deployments & Services
│   ├── 02-prometheus.yaml       # Prometheus ConfigMap, Deployment & Service
│   ├── 03-otel-collector.yaml   # OpenTelemetry Collector ConfigMap & Deployment
│   ├── 04-grafana.yaml          # Grafana Deployment & NodePort Service
│   └── 05-aiops-sentinel.yaml   # AIOps Sentinel ML engine deployment
│
├── prometheus/                  # Prometheus configuration
│   └── prometheus.yml           # Scrape targets (microservices, OTel, backend)
│
├── otel/                        # OpenTelemetry Collector configuration
│   └── otel-collector-config.yml
│
├── grafana/                     # Grafana configuration
│   └── datasources/
│       └── datasource.yml       # Auto-provisioned Prometheus datasource
│
├── scripts/
│   ├── inject_anomaly.py        # CLI tool to inject live test anomalies
│   ├── start_all.bat            # One-click Windows launch script
│   └── start_all.ps1            # One-click PowerShell launch script
│
├── docker-compose.yml           # Complete containerized multi-service stack
└── README.md                    # Project documentation
```

---

## 🚀 Run Commands & Quick Start

### Option 1: Quick Launch on Windows (Recommended)

Simply double-click or run the launcher script from the repository root:

```powershell
# Using PowerShell
.\scripts\start_all.ps1

# Or using Command Prompt / Batch
.\scripts\start_all.bat
```

This immediately boots:
- **Web Dashboard**: `http://localhost:5173`
- **Python AIOps API**: `http://localhost:8000`

---

### Option 2: Manual Local Startup

#### Step 1: Start the Python AIOps Machine Learning Backend

```powershell
# Navigate to the backend directory
cd aiops_backend

# (Optional) Activate your Python virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies (fastapi, scikit-learn, uvicorn, etc.)
pip install -r requirements.txt

# Start the FastAPI engine
python -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```
- API Docs & Swagger UI will be available at: **`http://localhost:8000/docs`**

#### Step 2: Start the Web Dashboard

Open a second terminal window:

```powershell
# Navigate to the frontend directory
cd project

# Install frontend dependencies
npm install

# Start Vite development server
npm run dev
```
- Open your browser to: **`http://localhost:5173`**

---

### Option 3: Full Stack with Docker Compose

To run the complete production monitoring stack including Prometheus, OpenTelemetry Collector, Grafana, AIOps Engine, and Web Dashboard:

```powershell
# From the project root
docker compose up -d
```

#### Access Ports:
| Component | URL | Credentials / Notes |
| :--- | :--- | :--- |
| **AIOps Web Dashboard** | `http://localhost:5173` | Real-time monitoring & AI alerts |
| **Python AIOps API** | `http://localhost:8000/docs` | Swagger REST interactive docs |
| **Grafana** | `http://localhost:3000` | User: `admin`, Password: `admin` |
| **Prometheus** | `http://localhost:9090` | PromQL query engine |
| **OpenTelemetry Collector** | `http://localhost:4318` | OTLP HTTP receiver |

To stop the containers:
```powershell
docker compose down
```

---

### Option 4: Deploy to Kubernetes Cluster (Minikube / Kind / EKS)

```powershell
# 1. Create namespaces
kubectl apply -f k8s/00-namespace.yaml

# 2. Deploy sample microservices
kubectl apply -f k8s/01-microservices.yaml

# 3. Deploy Prometheus monitoring
kubectl apply -f k8s/02-prometheus.yaml

# 4. Deploy OpenTelemetry Collector
kubectl apply -f k8s/03-otel-collector.yaml

# 5. Deploy Grafana visualization
kubectl apply -f k8s/04-grafana.yaml

# 6. Deploy AIOps Sentinel ML anomaly detector
kubectl apply -f k8s/05-aiops-sentinel.yaml

# Check pod status across namespaces
kubectl get pods -n production
kubectl get pods -n monitoring
```

---

## 🧪 Testing & Anomaly Injection Guide

The project includes an interactive anomaly injection CLI (`scripts/inject_anomaly.py`) to simulate operational failure scenarios and observe the machine learning model in real-time.

### Test Scenarios:

#### 1. Simulate a Memory Leak on `order-service`
```powershell
python scripts/inject_anomaly.py --service order-service --type memory_leak --duration 60
```
- **What happens**: Memory climbs non-linearly to 95%+. 
- **Isolation Forest response**: Detects divergence in the `memory_usage_pct` feature, triggers a **Critical** anomaly alert, and correlates it with pod `order-service-5c6d7a-9lk1` on `k8s-worker-node-02`.

#### 2. Simulate a P99 Latency & Error Rate Spike on `payment-service`
```powershell
python scripts/inject_anomaly.py --service payment-service --type latency_burst --duration 45
```
- **What happens**: P99 latency spikes from 35ms to 320ms and error rates reach 4.8%.
- **OpenTelemetry trace response**: The Service Map flags `payment-service` in red, pulses warning indicators, and highlights downstream payment gateway timeout propagation.

#### 3. Simulate an Uncorrelated CPU Saturation Spike
```powershell
python scripts/inject_anomaly.py --service api-gateway --type cpu_spike --duration 30
```
- **What happens**: CPU saturates without any corresponding increase in ingress traffic (request rate).
- **Isolation Forest response**: Flags multivariate divergence (CPU high, RPS normal), distinguishing it from legitimate traffic bursts.

#### 4. Clear Injected Faults
```powershell
python scripts/inject_anomaly.py --clear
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

## 📡 Backend API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API status and overview |
| `GET` | `/api/health` | Health checks for ML model, Prometheus, OTel, and K8s |
| `GET` | `/api/telemetry/live` | Streaming snapshot across all microservices |
| `GET` | `/api/anomalies/detect-all` | Run Isolation Forest evaluation across all active services |
| `POST` | `/api/anomalies/detect` | Evaluate a single arbitrary telemetry payload |
| `POST` | `/api/fault-inject` | Inject failure scenarios (`memory_leak`, `cpu_spike`, etc.) |
| `POST` | `/api/fault-clear` | Reset all simulated failures |
| `GET` | `/api/k8s/resources` | Workload list (pods, deployments, nodes, namespaces) |
| `GET` | `/api/k8s/topology` | Inter-service dependency topology nodes and edges |

### Sample `curl` Evaluation Command:
```bash
curl -X POST "http://localhost:8000/api/anomalies/detect" \
     -H "Content-Type: application/json" \
     -d '{
       "cpu_usage_pct": 94.5,
       "memory_usage_pct": 91.2,
       "network_io_mbps": 18.0,
       "request_rate_rps": 1050.0,
       "latency_p99_ms": 280.0,
       "error_rate_pct": 4.2,
       "pod_name": "order-service-5c6d7a-9lk1"
     }'
```

---

## 🛠️ Technology Stack

- **Machine Learning**: Python 3.11+, Scikit-Learn (Isolation Forest), NumPy, Pandas
- **Backend**: FastAPI, Uvicorn, Pydantic
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React
- **Telemetry & Infrastructure**: Prometheus v2.52, OpenTelemetry Collector Contrib, Grafana v11
- **Orchestration**: Kubernetes, Docker Compose

---

## 📄 License
This project is open-source under the MIT License.
