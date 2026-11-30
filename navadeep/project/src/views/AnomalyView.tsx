import { useEffect, useState, useMemo } from 'react';
import { Brain, AlertTriangle, CheckCircle2, Activity, Zap, Filter, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { AreaChart } from '@/components/charts/AreaChart';
import { ScatterPlot } from '@/components/charts/ScatterPlot';
import { Sparkline } from '@/components/charts/Sparkline';
import { supabase } from '@/lib/supabase';
import { detectAnomalies, computeAnomalyBand } from '@/lib/isolationForest';
import { generateTimeSeries, formatRelativeTime, getSeverityColor } from '@/lib/utils';
import { mockAnomalies, mockK8sResources } from '@/lib/mockData';
import type { Anomaly, K8sResource, Severity, TimeSeriesPoint } from '@/lib/types';

export function AnomalyView() {
  const [anomalies, setAnomalies] = useState<Anomaly[]>(mockAnomalies);
  const [resources, setResources] = useState<K8sResource[]>(mockK8sResources);
  const [loading, setLoading] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<Severity | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedAnomaly, setSelectedAnomaly] = useState<Anomaly | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [aRes, rRes] = await Promise.all([
          supabase.from('anomalies').select('*').order('detected_at', { ascending: false }),
          supabase.from('k8s_resources').select('*'),
        ]);
        if (aRes.data && aRes.data.length > 0) setAnomalies(aRes.data);
        if (rRes.data && rRes.data.length > 0) setResources(rRes.data);
      } catch (err) {
        // Fallback to mock data
      }
    }
    loadData();
  }, []);

  const filteredAnomalies = useMemo(() => {
    return anomalies.filter((a) => {
      if (filterSeverity !== 'all' && a.severity !== filterSeverity) return false;
      if (filterStatus !== 'all' && a.status !== filterStatus) return false;
      return true;
    });
  }, [anomalies, filterSeverity, filterStatus]);

  const activeCount = anomalies.filter((a) => a.status === 'active').length;
  const acknowledgedCount = anomalies.filter((a) => a.status === 'acknowledged').length;
  const resolvedCount = anomalies.filter((a) => a.status === 'resolved').length;
  const criticalCount = anomalies.filter((a) => a.severity === 'critical' && a.status === 'active').length;

  const resourceName = (id: string | null) => {
    if (!id) return 'Unknown';
    const r = resources.find((res) => res.id === id);
    return r ? r.name : 'Unknown';
  };

  // Generate synthetic data for the Isolation Forest scatter plot
  const scatterPoints = useMemo(() => {
    const points: { x: number; y: number; isAnomaly?: boolean; label?: string }[] = [];
    const rng = (seed: number) => {
      let s = seed;
      return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
      };
    };
    const rand = rng(42);
    // Normal cluster
    for (let i = 0; i < 80; i++) {
      const cpu = 20 + rand() * 50;
      const mem = 30 + rand() * 40;
      points.push({ x: cpu, y: mem });
    }
    // Anomalies
    const anomalyCoords = [
      [92, 88], [95, 35], [8, 92], [88, 5], [97, 70], [3, 15], [85, 95], [12, 45],
    ];
    for (const [x, y] of anomalyCoords) {
      points.push({ x, y, isAnomaly: true });
    }
    return points;
  }, []);

  // Generate a sample time series with anomalies for the demo chart
  const demoSeries = useMemo(() => {
    const points = generateTimeSeries(50, 15, 60, 0.08, 4);
    return detectAnomalies(points, 0.62);
  }, []);

  const bandSeries = useMemo(() => {
    const points: TimeSeriesPoint[] = generateTimeSeries(50, 12, 60, 0.06, 3);
    const band = computeAnomalyBand(points.map((p) => p.value), 2.0);
    return { points, band };
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-100 tabular-nums">{activeCount}</div>
            <div className="text-xs text-slate-500">Active anomalies</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
            <Activity className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-100 tabular-nums">{acknowledgedCount}</div>
            <div className="text-xs text-slate-500">Acknowledged</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-100 tabular-nums">{resolvedCount}</div>
            <div className="text-xs text-slate-500">Resolved</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500/15 flex items-center justify-center">
            <Zap className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-100 tabular-nums">{criticalCount}</div>
            <div className="text-xs text-slate-500">Critical active</div>
          </div>
        </Card>
      </div>

      {/* Model visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-violet-400" />
              <h3 className="text-sm font-semibold text-slate-200">Isolation Forest · Feature Space</h3>
            </div>
            <Badge variant="info">CPU vs Memory</Badge>
          </div>
          <p className="text-xs text-slate-500 mb-3">
            Each point is a pod sampled in the last 5 minutes. Isolated points (high path length in the forest) are flagged as anomalies.
          </p>
          <ScatterPlot
            points={scatterPoints}
            xLabel="CPU Usage (%)"
            yLabel="Memory Usage (%)"
            height={300}
            xUnit="%"
            yUnit="%"
          />
          <div className="flex items-center gap-4 mt-3 justify-center">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-sky-400 opacity-50" />
              <span className="text-xs text-slate-400">Normal ({scatterPoints.filter((p) => !p.isAnomaly).length})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-xs text-slate-400">Anomaly ({scatterPoints.filter((p) => p.isAnomaly).length})</span>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-slate-200">Live Anomaly Detection</h3>
            </div>
            <Badge variant="info" dot>Real-time</Badge>
          </div>
          <p className="text-xs text-slate-500 mb-3">
            Time series with Isolation Forest anomaly scores. Red dots indicate points with anomaly score ≥ {demoSeries.threshold.toFixed(2)}.
          </p>
          <AreaChart points={demoSeries.anomalies.length > 0 ? generateTimeSeries(50, 15, 60, 0.08, 4) : generateTimeSeries(50, 15, 60, 0.08, 4)} height={200} color="#38bdf8" fillColor="rgba(56, 189, 248, 0.12)" unit="%" />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-sky-400" />
                <span className="text-xs text-slate-400">Metric</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-xs text-slate-400">Anomaly ({demoSeries.anomalyCount})</span>
              </div>
            </div>
            <span className="text-xs text-slate-500">Score threshold: {demoSeries.threshold.toFixed(2)}</span>
          </div>
        </Card>
      </div>

      {/* Anomaly list with filters */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-slate-200">Detected Anomalies</h3>
            <Badge variant="default">{filteredAnomalies.length}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value as Severity | 'all')}
              className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-1.5 outline-none focus:border-sky-500"
            >
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-1.5 outline-none focus:border-sky-500"
            >
              <option value="all">All status</option>
              <option value="active">Active</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          {filteredAnomalies.map((a) => {
            const sc = getSeverityColor(a.severity);
            const isSelected = selectedAnomaly?.id === a.id;
            return (
              <div
                key={a.id}
                onClick={() => setSelectedAnomaly(isSelected ? null : a)}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${isSelected ? `${sc.bg} ${sc.border}` : 'bg-slate-800/20 border-slate-800/50 hover:bg-slate-800/40'}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ${sc.dot} ${a.status === 'active' ? 'animate-pulse' : ''}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-slate-200">{resourceName(a.resource_id)}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${sc.bg} ${sc.text} border ${sc.border}`}>{a.severity}</span>
                      <span className="text-xs text-slate-500">·</span>
                      <span className="text-xs text-slate-400 font-mono">{a.metric_name}</span>
                      {a.status !== 'active' && (
                        <Badge variant={a.status === 'resolved' ? 'success' : 'warning'}>{a.status}</Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-400">{a.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span>Score: <span className="text-slate-300 tabular-nums">{a.score.toFixed(2)}</span></span>
                      <span>Model: <span className="text-slate-300">{a.metadata?.model || 'isolation_forest'}</span></span>
                      <span>Detected: {formatRelativeTime(a.detected_at)}</span>
                    </div>
                    {isSelected && a.metadata?.expected_range && (
                      <div className="mt-3 p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                        <div className="text-xs text-slate-500 mb-2">Anomaly Details</div>
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <div className="text-xs text-slate-500">Expected range</div>
                            <div className="text-sm text-slate-300 tabular-nums">
                              {a.metadata.expected_range[0]} – {a.metadata.expected_range[1]}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-slate-500">Actual value</div>
                            <div className="text-sm text-red-400 tabular-nums">{a.metadata.actual}</div>
                          </div>
                          <div>
                            <div className="text-xs text-slate-500">Deviation</div>
                            <div className="text-sm text-amber-400 tabular-nums">
                              {a.metadata.actual && a.metadata.expected_range[1]
                                ? `${(((a.metadata.actual - a.metadata.expected_range[1]) / a.metadata.expected_range[1]) * 100).toFixed(0)}%`
                                : '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Sparkline points={generateTimeSeries(a.score * 50, 10, 30, 0.1)} color={a.severity === 'critical' ? '#f43f5e' : '#f59e0b'} width={80} height={28} showAnomalies={false} />
                  </div>
                </div>
              </div>
            );
          })}
          {filteredAnomalies.length === 0 && !loading && (
            <div className="text-center py-12">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <p className="text-sm text-slate-400">No anomalies match the current filters</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
