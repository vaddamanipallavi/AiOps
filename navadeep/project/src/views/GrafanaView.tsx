import { useState, useMemo } from 'react';
import {
  BarChart3,
  ExternalLink,
  Layers,
  Cpu,
  Search,
  Play,
  Copy,
  Check,
  Server,
  Activity,
  Maximize2,
  RefreshCw,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { AreaChart } from '@/components/charts/AreaChart';
import { MultiLineChart } from '@/components/charts/MultiLineChart';
import { generateTimeSeries } from '@/lib/utils';

export function GrafanaView() {
  const [activeTab, setActiveTab] = useState<'cluster' | 'otel' | 'aiops'>('cluster');
  const [promqlQuery, setPromqlQuery] = useState(
    'sum(rate(container_cpu_usage_seconds_total{namespace="production"}[5m])) by (pod)'
  );
  const [copiedQuery, setCopiedQuery] = useState(false);
  const [grafanaHost, setGrafanaHost] = useState('http://localhost:3000');
  const [queryRunning, setQueryRunning] = useState(false);

  // Preset PromQL Queries
  const presetQueries = [
    {
      name: 'Cluster Pod CPU Rate',
      query: 'sum(rate(container_cpu_usage_seconds_total{namespace="production"}[5m])) by (pod)',
      category: 'Prometheus',
    },
    {
      name: 'P99 HTTP Latency by Service',
      query: 'histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le, service))',
      category: 'OpenTelemetry',
    },
    {
      name: '5xx Error Rate Spike',
      query: 'sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) * 100',
      category: 'OpenTelemetry',
    },
    {
      name: 'Node Memory Saturation',
      query: '(node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes * 100',
      category: 'Prometheus',
    },
  ];

  // Visual graph series for the simulated Grafana panels
  const panel1Points = useMemo(() => generateTimeSeries(55, 12, 50, 0.05), [activeTab]);
  const panel2Points = useMemo(() => generateTimeSeries(78, 10, 50, 0.03), [activeTab]);
  const panel3Points = useMemo(() => generateTimeSeries(1.8, 0.4, 50, 0.07), [activeTab]);

  const handleCopy = () => {
    navigator.clipboard.writeText(promqlQuery);
    setCopiedQuery(true);
    setTimeout(() => setCopiedQuery(false), 2000);
  };

  const handleRunQuery = () => {
    setQueryRunning(true);
    setTimeout(() => setQueryRunning(false), 600);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-100">Grafana Telemetry & PromQL Analytics</h1>
            <Badge variant="info">Grafana v11 + Prometheus</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Standardized observability portal integrating Prometheus metrics, OpenTelemetry application telemetry, and PromQL exploration.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={grafanaHost}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white rounded-lg text-xs font-semibold shadow-lg shadow-orange-500/20 transition-all"
          >
            <span>Launch Standalone Grafana</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* PromQL Query Sandbox */}
      <Card className="p-4 bg-slate-900/90 border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-orange-400 font-mono">PromQL Explorer</span>
            <span className="text-[11px] text-slate-500">Query Prometheus / OpenTelemetry telemetry directly</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1 px-2 py-1 bg-slate-800/80 rounded"
            >
              {copiedQuery ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedQuery ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={promqlQuery}
              onChange={(e) => setPromqlQuery(e.target.value)}
              className="w-full bg-slate-950 px-3.5 py-2 rounded-lg border border-slate-700 text-sky-300 font-mono text-xs focus:outline-none focus:border-sky-500"
            />
          </div>
          <button
            onClick={handleRunQuery}
            disabled={queryRunning}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md shadow-sky-600/20"
          >
            {queryRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>Execute</span>
          </button>
        </div>

        {/* Preset quick links */}
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          <span className="text-[10px] text-slate-500 py-0.5">Presets:</span>
          {presetQueries.map((item) => (
            <button
              key={item.name}
              onClick={() => setPromqlQuery(item.query)}
              className="text-[10px] px-2 py-0.5 rounded bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 transition-all font-mono"
            >
              {item.name}
            </button>
          ))}
        </div>
      </Card>

      {/* Dashboard Tabs Selector */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('cluster')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'cluster'
              ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>K8s Cluster Overview (Prometheus)</span>
        </button>
        <button
          onClick={() => setActiveTab('otel')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'otel'
              ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Microservices APM (OpenTelemetry)</span>
        </button>
        <button
          onClick={() => setActiveTab('aiops')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'aiops'
              ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Isolation Forest Model Diagnostics</span>
        </button>
      </div>

      {/* Simulated Grafana Panels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Panel 1 */}
        <Card className="p-4 bg-slate-950/70">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-200">
              {activeTab === 'cluster'
                ? 'Pod CPU Utilization (%)'
                : activeTab === 'otel'
                ? 'HTTP Request Throughput (req/s)'
                : 'iForest Average Tree Path Depth'}
            </span>
            <span className="text-[10px] text-orange-400 font-mono">PromQL</span>
          </div>
          <AreaChart points={panel1Points} height={190} color="#f97316" fillColor="rgba(249, 115, 22, 0.12)" unit={activeTab === 'cluster' ? '%' : ''} />
          <div className="mt-2 text-[11px] text-slate-500 flex justify-between font-mono">
            <span>Avg: 54.2</span>
            <span>Max: 89.1</span>
          </div>
        </Card>

        {/* Panel 2 */}
        <Card className="p-4 bg-slate-950/70">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-200">
              {activeTab === 'cluster'
                ? 'Container Working Set Memory (%)'
                : activeTab === 'otel'
                ? 'P99 Latency by Route (ms)'
                : 'Anomaly Contamination Score Distribution'}
            </span>
            <span className="text-[10px] text-orange-400 font-mono">OpenTelemetry</span>
          </div>
          <AreaChart points={panel2Points} height={190} color="#38bdf8" fillColor="rgba(56, 189, 248, 0.12)" unit={activeTab === 'cluster' ? '%' : 'ms'} />
          <div className="mt-2 text-[11px] text-slate-500 flex justify-between font-mono">
            <span>Avg: 77.8</span>
            <span>P99: 94.6</span>
          </div>
        </Card>

        {/* Panel 3 */}
        <Card className="p-4 bg-slate-950/70">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-200">
              {activeTab === 'cluster'
                ? 'Network Interface Packets Dropped (pps)'
                : activeTab === 'otel'
                ? 'HTTP 5xx Error Ratio (%)'
                : 'Real-time Outlier Detection Envelope'}
            </span>
            <span className="text-[10px] text-orange-400 font-mono">AIOps</span>
          </div>
          <AreaChart points={panel3Points} height={190} color="#f43f5e" fillColor="rgba(244, 63, 94, 0.12)" unit="" />
          <div className="mt-2 text-[11px] text-slate-500 flex justify-between font-mono">
            <span>Current: 1.8</span>
            <span>Threshold: 2.5</span>
          </div>
        </Card>
      </div>

      {/* Grafana Integration Information Footer */}
      <Card className="p-4 bg-slate-900/60 border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 font-bold">
              G
            </div>
            <div>
              <p className="font-semibold text-slate-200">Grafana Data Source Connected: Prometheus v2.52 & OTel Collector</p>
              <p className="text-slate-500 text-[11px]">
                Endpoint: <code className="text-sky-400 font-mono">http://prometheus:9090</code> · Scrape Interval: 5s · Retention: 15d
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Datasource Healthy
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
