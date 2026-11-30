# AIOps Sentinel – Intelligent Kubernetes Anomaly Detection and Monitoring System

## 1. Project Overview

AIOps Sentinel is an intelligent monitoring and anomaly detection system designed to monitor Kubernetes-based applications and infrastructure.

The project collects real-time system metrics such as CPU usage, memory utilization, network traffic, request rate, latency, and error rates using Prometheus and OpenTelemetry.

It uses Machine Learning techniques, particularly the Isolation Forest algorithm, to identify unusual system behavior and detect potential performance issues.

The system provides monitoring dashboards and anomaly insights to help developers and administrators identify infrastructure problems early.

## 2. Objectives

- Monitor Kubernetes applications and infrastructure in real time.
- Collect system and application telemetry data.
- Detect abnormal system behavior using Machine Learning.
- Identify unusual CPU, memory, network, and application performance patterns.
- Visualize monitoring metrics through Grafana dashboards.
- Improve system reliability and performance through intelligent monitoring.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API development |
| Isolation Forest | Machine Learning anomaly detection |
| Prometheus | Metrics collection and monitoring |
| OpenTelemetry | Telemetry collection |
| Grafana | Monitoring dashboards |
| Docker | Containerization |
| Kubernetes | Container orchestration |
| React | Frontend development |
| TypeScript | Frontend programming |

## 4. System Architecture

The system follows this workflow:

1. **Telemetry Collection:** OpenTelemetry collects infrastructure and application metrics.
2. **Metrics Monitoring:** Prometheus collects and stores monitoring metrics.
3. **Data Processing:** The FastAPI backend processes telemetry data and prepares it for analysis.
4. **Anomaly Detection:** The Isolation Forest model identifies unusual patterns in the collected metrics.
5. **REST API:** FastAPI exposes endpoints for accessing anomaly detection results.
6. **Visualization:** Grafana dashboards display system performance and monitoring information.

## 5. Key Features

- Real-time infrastructure monitoring.
- CPU and memory utilization tracking.
- Network traffic monitoring.
- Application request rate and latency analysis.
- Machine Learning-based anomaly detection.
- Telemetry data processing.
- REST API integration.
- Grafana-based visualization.
- Docker-based deployment support.
- Kubernetes monitoring support.

## 6. Project Structure

```text
navadeep/
│
├── aiops_backend/
│   └── FastAPI backend and anomaly detection
│
├── project/
│   └── React frontend application
│
├── grafana/
│   └── Grafana dashboard configuration
│
├── prometheus/
│   └── Prometheus configuration
│
├── otel/
│   └── OpenTelemetry configuration
│
├── k8s/
│   └── Kubernetes deployment configuration
│
├── scripts/
│   └── Automation and execution scripts
│
├── docker-compose.yml
│
└── README.md
```

## 7. Prerequisites

Install the following tools before running the project:

- Python 3.x
- Node.js and npm
- Docker Desktop
- Git
- Kubernetes environment (if running the Kubernetes deployment)

## 8. Installation and Execution

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd navadeep
```

### Step 2: Start the Frontend

```bash
cd project
npm install
npm run dev
```

Open the local Vite URL displayed in the terminal.

### Step 3: Start the Backend

Open another terminal:

```bash
cd aiops_backend
```

Install the Python dependencies using the project's requirements file:

```bash
pip install -r requirements.txt
```

Start the FastAPI application (adjust the module name if your entry-point file differs):

```bash
uvicorn main:app --reload
```

### Step 4: Start Monitoring Services

From the main project directory:

```bash
docker compose up -d
```

This starts the services defined in your Docker Compose configuration.

### Step 5: Access the Monitoring Dashboard

Open the configured Grafana URL in your browser and verify that the monitoring dashboards are available.

## 9. Machine Learning Approach

The project uses the Isolation Forest algorithm for anomaly detection.

Isolation Forest is an unsupervised Machine Learning algorithm that identifies unusual observations by isolating data points that differ significantly from normal patterns.

The model analyzes telemetry metrics and assigns anomaly predictions.

- `1` – Normal observation
- `-1` – Anomalous observation

This helps identify unusual infrastructure behavior and potential performance problems.

## 10. Expected Outcome

AIOps Sentinel provides an intelligent monitoring solution that combines infrastructure monitoring, telemetry processing, and Machine Learning-based anomaly detection.

It helps administrators understand system behavior, identify abnormal patterns, and improve the reliability and performance of Kubernetes applications.

## 11. Future Enhancements

- Automated anomaly alerts and notifications.
- Predictive infrastructure failure detection.
- Automatic Kubernetes pod scaling.
- Advanced Machine Learning models.
- Historical anomaly analysis.
- Integration with additional cloud monitoring platforms.

## 12. Contributors

**Project Name:** AIOps Sentinel

**Domain:** Artificial Intelligence and DevOps (AIOps)

**Technologies:** FastAPI, Python, React, Prometheus, OpenTelemetry, Grafana, Docker and Kubernetes.

---

*Developed as an academic capstone project.*
