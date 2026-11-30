/*
# AIOps Anomaly Detection Dashboard Schema

1. Purpose
- Stores Kubernetes resource metadata, time-series metrics, detected anomalies,
  alerts, service definitions, and service dependencies for an AIOps monitoring
  dashboard with Isolation Forest anomaly detection.

2. New Tables
- `k8s_resources` — Kubernetes resources (pods, services, deployments, nodes)
  - id, name, kind (pod/service/deployment/node), namespace, status, cpu_usage, memory_usage,
    labels (jsonb), node_name, created_at, updated_at
- `services` — Logical services tracked for health and SLO
  - id, name, namespace, health_status, error_rate, latency_p99, throughput, slo_target,
    owner_team, created_at, updated_at
- `service_dependencies` — Edges between services for the service map topology
  - id, source_service, target_service, call_rate, error_rate, avg_latency, created_at
- `metrics` — Time-series metric data points (Prometheus-style)
  - id, resource_id, metric_name, value, unit, timestamp, labels (jsonb)
- `anomalies` — Detected anomalies from the Isolation Forest model
  - id, resource_id, metric_name, severity (low/medium/high/critical), score, description,
    status (active/resolved/acknowledged), detected_at, resolved_at, metadata (jsonb)
- `alerts` — Alert management
  - id, title, description, severity, status (active/acknowledged/resolved), source,
    resource_id, metric_name, threshold, current_value, triggered_at, resolved_at,
    acknowledged_at, acknowledged_by

3. Indexes
- Indexes on resource_id, metric_name, status, severity, timestamp for fast queries.

4. Security
- RLS enabled on all tables.
- Single-tenant no-auth app: anon + authenticated have full CRUD (data is intentionally shared).
*/

CREATE TABLE IF NOT EXISTS k8s_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('pod', 'service', 'deployment', 'node')),
  namespace text NOT NULL DEFAULT 'default',
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'pending', 'failed', 'crashloop', 'terminating', 'unknown')),
  cpu_usage numeric DEFAULT 0,
  memory_usage numeric DEFAULT 0,
  labels jsonb DEFAULT '{}'::jsonb,
  node_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  namespace text NOT NULL DEFAULT 'default',
  health_status text NOT NULL DEFAULT 'healthy' CHECK (health_status IN ('healthy', 'degraded', 'unhealthy', 'unknown')),
  error_rate numeric DEFAULT 0,
  latency_p99 numeric DEFAULT 0,
  throughput numeric DEFAULT 0,
  slo_target numeric DEFAULT 99.9,
  owner_team text DEFAULT 'platform',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS service_dependencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_service text NOT NULL,
  target_service text NOT NULL,
  call_rate numeric DEFAULT 0,
  error_rate numeric DEFAULT 0,
  avg_latency numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid REFERENCES k8s_resources(id) ON DELETE CASCADE,
  metric_name text NOT NULL,
  value numeric NOT NULL,
  unit text DEFAULT '',
  timestamp timestamptz DEFAULT now(),
  labels jsonb DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS anomalies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid REFERENCES k8s_resources(id) ON DELETE CASCADE,
  metric_name text NOT NULL,
  severity text NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  score numeric NOT NULL DEFAULT 0,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved')),
  detected_at timestamptz DEFAULT now(),
  resolved_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  severity text NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved')),
  source text NOT NULL DEFAULT 'system',
  resource_id uuid REFERENCES k8s_resources(id) ON DELETE SET NULL,
  metric_name text,
  threshold numeric,
  current_value numeric,
  triggered_at timestamptz DEFAULT now(),
  resolved_at timestamptz,
  acknowledged_at timestamptz,
  acknowledged_by text
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_metrics_resource_id ON metrics(resource_id);
CREATE INDEX IF NOT EXISTS idx_metrics_metric_name ON metrics(metric_name);
CREATE INDEX IF NOT EXISTS idx_metrics_timestamp ON metrics(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_anomalies_resource_id ON anomalies(resource_id);
CREATE INDEX IF NOT EXISTS idx_anomalies_status ON anomalies(status);
CREATE INDEX IF NOT EXISTS idx_anomalies_severity ON anomalies(severity);
CREATE INDEX IF NOT EXISTS idx_anomalies_detected_at ON anomalies(detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_triggered_at ON alerts(triggered_at DESC);
CREATE INDEX IF NOT EXISTS idx_k8s_resources_kind ON k8s_resources(kind);
CREATE INDEX IF NOT EXISTS idx_k8s_resources_namespace ON k8s_resources(namespace);
CREATE INDEX IF NOT EXISTS idx_k8s_resources_status ON k8s_resources(status);
CREATE INDEX IF NOT EXISTS idx_services_health ON services(health_status);

-- Enable RLS on all tables
ALTER TABLE k8s_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_dependencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomalies ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- k8s_resources policies (single-tenant, no auth — data is intentionally shared)
DROP POLICY IF EXISTS "anon_select_k8s_resources" ON k8s_resources;
CREATE POLICY "anon_select_k8s_resources" ON k8s_resources FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_k8s_resources" ON k8s_resources;
CREATE POLICY "anon_insert_k8s_resources" ON k8s_resources FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_k8s_resources" ON k8s_resources;
CREATE POLICY "anon_update_k8s_resources" ON k8s_resources FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_k8s_resources" ON k8s_resources;
CREATE POLICY "anon_delete_k8s_resources" ON k8s_resources FOR DELETE
  TO anon, authenticated USING (true);

-- services policies
DROP POLICY IF EXISTS "anon_select_services" ON services;
CREATE POLICY "anon_select_services" ON services FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_services" ON services;
CREATE POLICY "anon_insert_services" ON services FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_services" ON services;
CREATE POLICY "anon_update_services" ON services FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_services" ON services;
CREATE POLICY "anon_delete_services" ON services FOR DELETE
  TO anon, authenticated USING (true);

-- service_dependencies policies
DROP POLICY IF EXISTS "anon_select_service_deps" ON service_dependencies;
CREATE POLICY "anon_select_service_deps" ON service_dependencies FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_service_deps" ON service_dependencies;
CREATE POLICY "anon_insert_service_deps" ON service_dependencies FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_service_deps" ON service_dependencies;
CREATE POLICY "anon_update_service_deps" ON service_dependencies FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_service_deps" ON service_dependencies;
CREATE POLICY "anon_delete_service_deps" ON service_dependencies FOR DELETE
  TO anon, authenticated USING (true);

-- metrics policies
DROP POLICY IF EXISTS "anon_select_metrics" ON metrics;
CREATE POLICY "anon_select_metrics" ON metrics FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_metrics" ON metrics;
CREATE POLICY "anon_insert_metrics" ON metrics FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_metrics" ON metrics;
CREATE POLICY "anon_update_metrics" ON metrics FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_metrics" ON metrics;
CREATE POLICY "anon_delete_metrics" ON metrics FOR DELETE
  TO anon, authenticated USING (true);

-- anomalies policies
DROP POLICY IF EXISTS "anon_select_anomalies" ON anomalies;
CREATE POLICY "anon_select_anomalies" ON anomalies FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_anomalies" ON anomalies;
CREATE POLICY "anon_insert_anomalies" ON anomalies FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_anomalies" ON anomalies;
CREATE POLICY "anon_update_anomalies" ON anomalies FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_anomalies" ON anomalies;
CREATE POLICY "anon_delete_anomalies" ON anomalies FOR DELETE
  TO anon, authenticated USING (true);

-- alerts policies
DROP POLICY IF EXISTS "anon_select_alerts" ON alerts;
CREATE POLICY "anon_select_alerts" ON alerts FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_alerts" ON alerts;
CREATE POLICY "anon_insert_alerts" ON alerts FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_alerts" ON alerts;
CREATE POLICY "anon_update_alerts" ON alerts FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_alerts" ON alerts;
CREATE POLICY "anon_delete_alerts" ON alerts FOR DELETE
  TO anon, authenticated USING (true);