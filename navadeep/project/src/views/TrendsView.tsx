import { useState, useMemo } from 'react';
import {
  TrendingUp,
  Brain,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  Layers,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Zap,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { AreaChart } from '@/components/charts/AreaChart';
import { BarChart } from '@/components/charts/BarChart';
import { generateTimeSeries } from '@/lib/utils';

export function TrendsView() {
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('7d');

  // Baseline vs Anomaly data points
  const baselinePoints = useMemo(() => {
    return generateTimeSeries(45, 8, 48, 0.04, 2.5);
  }, [timeRange]);

  const anomalyScorePoints = useMemo(() => {
    return generateTimeSeries(0.35, 0.15, 48, 0.08, 3.2);
  }, [timeRange]);

  // Comparison: Traditional Static Alerts vs AIOps Isolation Forest
  const alertReductionData = [
    { label: 'Mon', staticAlerts: 48, aiopsAlerts: 6 },
    { label: 'Tue', staticAlerts: 55, aiopsAlerts: 8 },
    { label: 'Wed', staticAlerts: 62, aiopsAlerts: 7 },
    { label: 'Thu', staticAlerts: 78, aiopsAlerts: 9 },
    { label: 'Fri', staticAlerts: 92, aiopsAlerts: 11 },
    { label: 'Sat', staticAlerts: 34, aiopsAlerts: 4 },
    { label: 'Sun', staticAlerts: 28, aiopsAlerts: 3 },
  ];

  // Bar chart for weekly anomalies by service
  const anomalyByService = [
    { label: 'payment-svc', value: 38, color: '#f43f5e' },
    { label: 'order-svc', value: 24, color: '#f59e0b' },
    { label: 'api-gateway', value: 12, color: '#38bdf8' },
    { label: 'inventory-svc', value: 6, color: '#10b981' },
    { label: 'auth-svc', value: 4, color: '#a78bfa' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-100">Historical Trends & AIOps Analytics</h1>
            <Badge variant="success">79% Noise Reduction</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Evaluate Isolation Forest anomaly patterns over time and compare against conventional static threshold alert baselines.
          </p>
        </div>

        {/* Time Selector */}
        <div className="flex items-center bg-slate-900/80 border border-slate-800 rounded-lg p-0.5 text-xs">
          {(['24h', '7d', '30d'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`px-3 py-1.5 rounded uppercase font-semibold transition-all ${
                timeRange === r
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Stats Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="False Positive Alerts Filtered"
          value="82.4"
          unit="%"
          icon={<ShieldCheck className="w-5 h-5" />}
          accentColor="#10b981"
          trend={{ value: 14.2, positive: true }}
          sublabel="Versus fixed threshold triggers"
        />
        <StatCard
          label="Mean Time to Detect (MTTD)"
          value="1.8"
          unit="mins"
          icon={<Clock className="w-5 h-5" />}
          accentColor="#38bdf8"
          trend={{ value: 64.0, positive: true }}
          sublabel="Reduced from 14.5 mins"
        />
        <StatCard
          label="Isolation Forest Precision"
          value="94.2"
          unit="%"
          icon={<Brain className="w-5 h-5" />}
          accentColor="#a78bfa"
          trend={{ value: 3.1, positive: true }}
          sublabel="Unsupervised multivariate fit"
        />
        <StatCard
          label="Total Telemetry Ingested"
          value="42.8"
          unit="M"
          icon={<Zap className="w-5 h-5" />}
          accentColor="#f59e0b"
          trend={{ value: 18.5, positive: true }}
          sublabel="Prometheus & OpenTelemetry"
        />
      </div>

      {/* Comparison: Static Threshold vs AIOps Isolation Forest */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Alert Fatigue Reduction: Traditional Static Thresholds vs AIOps Isolation Forest
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Traditional fixed thresholds produce excessive false alarms during high-traffic spikes, whereas AIOps correlates multivariate context.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
            397 False Alerts Suppressed
          </span>
        </div>

        {/* Visual Bar Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="text-slate-500 border-b border-slate-800/80">
                <th className="py-2.5 px-3">Day</th>
                <th className="py-2.5 px-3">Fixed Threshold Triggers (Noisy)</th>
                <th className="py-2.5 px-3">AIOps Isolation Forest (True Anomalies)</th>
                <th className="py-2.5 px-3">Noise Reduced</th>
                <th className="py-2.5 px-3 text-right">Reduction Ratio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 font-mono">
              {alertReductionData.map((row) => {
                const suppressed = row.staticAlerts - row.aiopsAlerts;
                const ratio = ((suppressed / row.staticAlerts) * 100).toFixed(1);
                return (
                  <tr key={row.label} className="hover:bg-slate-900/40">
                    <td className="py-3 px-3 font-sans font-medium text-slate-300">{row.label}</td>
                    <td className="py-3 px-3 text-rose-400">
                      <div className="flex items-center gap-2">
                        <span>{row.staticAlerts}</span>
                        <div className="w-24 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-rose-500 h-full rounded-full" style={{ width: `${(row.staticAlerts / 100) * 100}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-sky-400">
                      <div className="flex items-center gap-2">
                        <span>{row.aiopsAlerts}</span>
                        <div className="w-24 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-sky-500 h-full rounded-full" style={{ width: `${(row.aiopsAlerts / 100) * 100}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-emerald-400">-{suppressed} false alarms</td>
                    <td className="py-3 px-3 text-right text-emerald-400 font-semibold">{ratio}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Historical Telemetry & Anomaly Distribution Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Telemetry Trend & Anomaly Density</h3>
              <p className="text-xs text-slate-400">Historical cluster CPU / Memory envelope over {timeRange}</p>
            </div>
            <Badge variant="info">Prometheus Scrapes</Badge>
          </div>
          <AreaChart points={baselinePoints} height={230} color="#38bdf8" fillColor="rgba(56, 189, 248, 0.12)" unit="%" />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400">
            <span>Mean Utilization: 48.2%</span>
            <span>Upper Tolerance Band: 82.5%</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Cumulative Anomalies by Microservice</h3>
              <p className="text-xs text-slate-400">Identified root-cause distribution across pods and services</p>
            </div>
            <Badge variant="warning">Correlated</Badge>
          </div>
          <BarChart data={anomalyByService} height={230} unit=" incidents" />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400">
            <span>Most affected: payment-service (38)</span>
            <span>Least affected: auth-service (4)</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
