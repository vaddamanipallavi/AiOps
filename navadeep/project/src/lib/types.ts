export type ResourceKind = 'pod' | 'service' | 'deployment' | 'node';
export type ResourceStatus = 'running' | 'pending' | 'failed' | 'crashloop' | 'terminating' | 'unknown';
export type HealthStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unknown';
export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type AnomalyStatus = 'active' | 'acknowledged' | 'resolved';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';

export interface K8sResource {
  id: string;
  name: string;
  kind: ResourceKind;
  namespace: string;
  status: ResourceStatus;
  cpu_usage: number;
  memory_usage: number;
  labels: Record<string, string>;
  node_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  namespace: string;
  health_status: HealthStatus;
  error_rate: number;
  latency_p99: number;
  throughput: number;
  slo_target: number;
  owner_team: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceDependency {
  id: string;
  source_service: string;
  target_service: string;
  call_rate: number;
  error_rate: number;
  avg_latency: number;
  created_at: string;
}

export interface MetricPoint {
  id: string;
  resource_id: string | null;
  metric_name: string;
  value: number;
  unit: string;
  timestamp: string;
  labels: Record<string, string>;
}

export interface Anomaly {
  id: string;
  resource_id: string | null;
  metric_name: string;
  severity: Severity;
  score: number;
  description: string;
  status: AnomalyStatus;
  detected_at: string;
  resolved_at: string | null;
  metadata: {
    model?: string;
    expected_range?: number[];
    actual?: number;
    [key: string]: unknown;
  };
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  status: AlertStatus;
  source: string;
  resource_id: string | null;
  metric_name: string | null;
  threshold: number | null;
  current_value: number | null;
  triggered_at: string;
  resolved_at: string | null;
  acknowledged_at: string | null;
  acknowledged_by: string | null;
}

export interface TimeSeriesPoint {
  timestamp: number;
  value: number;
  isAnomaly?: boolean;
}

export interface MetricSeries {
  name: string;
  unit: string;
  points: TimeSeriesPoint[];
}

export type ViewKey =
  | 'dashboard'
  | 'realtime'
  | 'anomalies'
  | 'alerts'
  | 'resources'
  | 'service-map'
  | 'trends'
  | 'grafana';
