import { useEffect, useState } from 'react';
import {
  Cpu, MemoryStick, AlertTriangle, Activity, Boxes, Zap, TrendingDown, Gauge as GaugeIcon,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { AreaChart } from '@/components/charts/AreaChart';
import { Sparkline } from '@/components/charts/Sparkline';
import { Gauge } from '@/components/charts/Gauge';
import { BarChart } from '@/components/charts/BarChart';
import { useLiveClusterData } from '@/lib/liveData';
import { supabase } from '@/lib/supabase';
import { generateTimeSeries, formatRelativeTime, getSeverityColor, getStatusColor } from '@/lib/utils';
import { mockAnomalies, mockAlerts, mockK8sResources, mockServices } from '@/lib/mockData';
import type { Anomaly, Alert, K8sResource, Service } from '@/lib/types';

interface DashboardViewProps {
  onNavigate: (view: string) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const live = useLiveClusterData(3000);
  const [anomalies, setAnomalies] = useState<Anomaly[]>(mockAnomalies.slice(0, 5));
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts.filter((a) => a.status === 'active').slice(0, 5));
  const [resources, setResources] = useState<K8sResource[]>(mockK8sResources);
  const [services, setServices] = useState<Service[]>(mockServices);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [aRes, alRes, rRes, sRes] = await Promise.all([
          supabase.from('anomalies').select('*').order('detected_at', { ascending: false }).limit(5),
          supabase.from('alerts').select('*').eq('status', 'active').order('triggered_at', { ascending: false }).limit(5),
          supabase.from('k8s_resources').select('*'),
          supabase.from('services').select('*'),
        ]);
        if (aRes.data && aRes.data.length > 0) setAnomalies(aRes.data);
        if (alRes.data && alRes.data.length > 0) setAlerts(alRes.data);
        if (rRes.data && rRes.data.length > 0) setResources(rRes.data);
        if (sRes.data && sRes.data.length > 0) setServices(sRes.data);
      } catch (err) {
        // Keep initial mock data
      }
    }
    loadData();
    const id = setInterval(loadData, 10000);
    return () => clearInterval(id);
  }, []);

  const pods = resources.filter((r) => r.kind === 'pod');
  const nodes = resources.filter((r) => r.kind === 'node');
  const deployments = resources.filter((r) => r.kind === 'deployment');
  const runningPods = pods.filter((p) => p.status === 'running').length;
  const problemPods = pods.filter((p) => p.status !== 'running').length;
  const activeAnomalies = anomalies.filter((a) => a.status === 'active').length;
  const activeAlerts = alerts.filter((a) => a.status === 'active').length;
  const unhealthyServices = services.filter((s) => s.health_status !== 'healthy').length;

  const cpuPoints = live.cpu.points;
  const memPoints = live.memory.points;
  const errorPoints = live.errorRate.points;

  const serviceBarData = services.slice(0, 7).map((s) => ({
    label: s.name.replace('-service', '').replace('-gateway', ''),
    value: s.latency_p99,
    color: s.health_status === 'healthy' ? '#10b981' : s.health_status === 'degraded' ? '#f59e0b' : '#f43f5e',
  }));

  return (
    <div className="p-6 space-y-6">
      {/* Top stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Cluster CPU"
          value={live.cpu.value.toFixed(1)}
          unit="%"
          icon={<Cpu className="w-5 h-5" />}
          accentColor="#38bdf8"
          sparkline={<Sparkline points={cpuPoints} color="#38bdf8" width={100} height={32} />}
          trend={{ value: 5.2, positive: false }}
          sublabel={`${nodes.length} nodes · ${deployments.length} deployments`}
        />
        <StatCard
          label="Cluster Memory"
          value={live.memory.value.toFixed(1)}
          unit="%"
          icon={<MemoryStick className="w-5 h-5" />}
          accentColor="#a78bfa"
          sparkline={<Sparkline points={memPoints} color="#a78bfa" width={100} height={32} />}
          trend={{ value: 2.1, positive: false }}
          sublabel={`${pods.length} pods monitored`}
        />
        <StatCard
          label="Active Anomalies"
          value={activeAnomalies}
          icon={<AlertTriangle className="w-5 h-5" />}
          accentColor="#f59e0b"
          sparkline={<Sparkline points={generateTimeSeries(activeAnomalies, 1, 30, 0.1)} color="#f59e0b" width={100} height={32} />}
          trend={{ value: 12.5, positive: false }}
          sublabel="Isolation Forest model"
        />
        <StatCard
          label="Active Alerts"
          value={activeAlerts}
          icon={<Zap className="w-5 h-5" />}
          accentColor="#f43f5e"
          sparkline={<Sparkline points={generateTimeSeries(activeAlerts, 1, 30, 0.1)} color="#f43f5e" width={100} height={32} />}
          trend={{ value: 8.3, positive: false }}
          sublabel="Threshold + ML combined"
        />
      </div>

      {/* Cluster health gauges + service latency bar chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Node Resource Pressure</h3>
            <Badge variant="info" dot>Live</Badge>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {nodes.map((node) => (
              <div key={node.id} className="flex flex-col items-center bg-slate-800/20 rounded-lg p-3">
                <Gauge
                  value={node.cpu_usage}
                  label={node.name.replace('node-', '')}
                  size={100}
                  thresholds={{ warning: 70, critical: 85 }}
                />
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-slate-500">Mem</span>
                  <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${node.memory_usage > 85 ? 'bg-red-500' : node.memory_usage > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${node.memory_usage}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-400 tabular-nums">{node.memory_usage.toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Service P99 Latency</h3>
              <p className="text-xs text-slate-500 mt-0.5">OpenTelemetry traces · last 5 min</p>
            </div>
            <button onClick={() => onNavigate('trends')} className="text-xs text-sky-400 hover:text-sky-300">
              View trends →
            </button>
          </div>
          {!loading && <BarChart data={serviceBarData} height={220} unit="ms" />}
        </Card>
      </div>

      {/* Live charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-slate-200">CPU Utilization</h3>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">{live.cpu.value.toFixed(1)}%</span>
          </div>
          <AreaChart points={cpuPoints} height={180} color="#38bdf8" fillColor="rgba(56, 189, 248, 0.12)" unit="%" />
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MemoryStick className="w-4 h-4 text-violet-400" />
              <h3 className="text-sm font-semibold text-slate-200">Memory Utilization</h3>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">{live.memory.value.toFixed(1)}%</span>
          </div>
          <AreaChart points={memPoints} height={180} color="#a78bfa" fillColor="rgba(167, 139, 250, 0.12)" unit="%" />
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-semibold text-slate-200">Error Rate</h3>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">{live.errorRate.value.toFixed(2)}%</span>
          </div>
          <AreaChart points={errorPoints} height={180} color="#f43f5e" fillColor="rgba(244, 63, 94, 0.12)" unit="%" />
        </Card>
      </div>

      {/* Recent anomalies + alerts + pod status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-slate-200">Recent Anomalies</h3>
            </div>
            <button onClick={() => onNavigate('anomalies')} className="text-xs text-sky-400 hover:text-sky-300">
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {anomalies.slice(0, 5).map((a) => {
              const sc = getSeverityColor(a.severity);
              return (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/20 hover:bg-slate-800/40 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-1.5 ${sc.dot} ${a.status === 'active' ? 'animate-pulse' : ''}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300 truncate">{a.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs ${sc.text}`}>{a.severity}</span>
                      <span className="text-xs text-slate-600">·</span>
                      <span className="text-xs text-slate-500 font-mono">{a.metric_name}</span>
                      <span className="text-xs text-slate-600">·</span>
                      <span className="text-xs text-slate-500">{formatRelativeTime(a.detected_at)}</span>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500 tabular-nums">{a.score.toFixed(2)}</span>
                </div>
              );
            })}
            {anomalies.length === 0 && !loading && (
              <p className="text-sm text-slate-500 text-center py-8">No anomalies detected</p>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-red-400" />
              <h3 className="text-sm font-semibold text-slate-200">Active Alerts</h3>
            </div>
            <button onClick={() => onNavigate('alerts')} className="text-xs text-sky-400 hover:text-sky-300">
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 5).map((a) => {
              const sc = getSeverityColor(a.severity);
              return (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/20 hover:bg-slate-800/40 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-1.5 ${sc.dot} animate-pulse`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300 truncate">{a.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs ${sc.text}`}>{a.severity}</span>
                      <span className="text-xs text-slate-600">·</span>
                      <span className="text-xs text-slate-500 font-mono">{a.source}</span>
                      <span className="text-xs text-slate-600">·</span>
                      <span className="text-xs text-slate-500">{formatRelativeTime(a.triggered_at)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            {alerts.length === 0 && !loading && (
              <p className="text-sm text-slate-500 text-center py-8">No active alerts</p>
            )}
          </div>
        </Card>
      </div>

      {/* Pod status summary */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Boxes className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-slate-200">Pod Health Summary</h3>
          </div>
          <button onClick={() => onNavigate('resources')} className="text-xs text-sky-400 hover:text-sky-300">
            Explore resources →
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3 p-3 bg-slate-800/20 rounded-lg">
            <GaugeIcon className="w-8 h-8 text-emerald-400" />
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{runningPods}</div>
              <div className="text-xs text-slate-500">Running</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-slate-800/20 rounded-lg">
            <AlertTriangle className="w-8 h-8 text-red-400" />
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{problemPods}</div>
              <div className="text-xs text-slate-500">Problem pods</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-slate-800/20 rounded-lg">
            <Activity className="w-8 h-8 text-sky-400" />
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{services.length - unhealthyServices}</div>
              <div className="text-xs text-slate-500">Healthy services</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-slate-800/20 rounded-lg">
            <TrendingDown className="w-8 h-8 text-amber-400" />
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{unhealthyServices}</div>
              <div className="text-xs text-slate-500">Degraded services</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
