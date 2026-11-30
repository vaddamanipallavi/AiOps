import { useState, useMemo } from 'react';
import {
  Network,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldAlert,
  Server,
  Layers,
  Zap,
  Info,
  Radio,
  Search,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { mockServices, mockServiceDependencies, mockAnomalies, mockK8sResources } from '@/lib/mockData';
import type { Service, ServiceDependency } from '@/lib/types';

interface ServiceNodeVisual {
  id: string;
  name: string;
  x: number;
  y: number;
  tier: string;
  health: 'healthy' | 'degraded' | 'unhealthy';
  latency: number;
  throughput: number;
  errorRate: number;
  podCount: number;
}

export function ServiceMapView() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>('svc-02'); // order-service
  const [filterHealth, setFilterHealth] = useState<'all' | 'healthy' | 'degraded' | 'unhealthy'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Enhanced node positions for topology canvas
  const serviceNodes: ServiceNodeVisual[] = useMemo(() => {
    return [
      {
        id: 'svc-01',
        name: 'api-gateway',
        x: 120,
        y: 200,
        tier: 'Ingress / Gateway',
        health: 'healthy',
        latency: 42,
        throughput: 1650,
        errorRate: 0.04,
        podCount: 3,
      },
      {
        id: 'svc-05',
        name: 'auth-service',
        x: 360,
        y: 90,
        tier: 'Security & Token Verification',
        health: 'healthy',
        latency: 16,
        throughput: 1890,
        errorRate: 0.02,
        podCount: 2,
      },
      {
        id: 'svc-02',
        name: 'order-service',
        x: 380,
        y: 230,
        tier: 'Core Commerce Engine',
        health: 'degraded',
        latency: 184,
        throughput: 940,
        errorRate: 2.15,
        podCount: 4,
      },
      {
        id: 'svc-03',
        name: 'payment-service',
        x: 640,
        y: 130,
        tier: 'Financial & Gateway Processing',
        health: 'unhealthy',
        latency: 310,
        throughput: 320,
        errorRate: 4.82,
        podCount: 3,
      },
      {
        id: 'svc-04',
        name: 'inventory-service',
        x: 640,
        y: 270,
        tier: 'Stock & Warehouse Catalog',
        health: 'healthy',
        latency: 28,
        throughput: 1120,
        errorRate: 0.01,
        podCount: 2,
      },
      {
        id: 'svc-06',
        name: 'notification-service',
        x: 640,
        y: 390,
        tier: 'Push & Async Event Notifier',
        health: 'healthy',
        latency: 64,
        throughput: 240,
        errorRate: 0.08,
        podCount: 2,
      },
    ];
  }, []);

  const selectedNode = serviceNodes.find((n) => n.id === selectedServiceId) || serviceNodes[0];
  const selectedService = mockServices.find((s) => s.name === selectedNode.name);
  const selectedAnomalies = mockAnomalies.filter((a) =>
    a.description.toLowerCase().includes(selectedNode.name.toLowerCase()) ||
    (a.metadata?.affected_pod as string)?.includes(selectedNode.name)
  );
  const selectedPods = mockK8sResources.filter((r) =>
    r.kind === 'pod' && r.name.toLowerCase().includes(selectedNode.name.toLowerCase())
  );

  const filteredNodes = serviceNodes.filter((node) => {
    if (filterHealth !== 'all' && node.health !== filterHealth) return false;
    if (searchTerm && !node.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const getHealthBorder = (health: string) => {
    switch (health) {
      case 'healthy':
        return 'border-emerald-500/50 shadow-emerald-500/10 hover:border-emerald-400';
      case 'degraded':
        return 'border-amber-500/60 shadow-amber-500/20 hover:border-amber-400 ring-2 ring-amber-500/20';
      case 'unhealthy':
        return 'border-rose-500/80 shadow-rose-500/30 hover:border-rose-400 ring-2 ring-rose-500/30 animate-pulse';
      default:
        return 'border-slate-700';
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'degraded':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'unhealthy':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      default:
        return 'text-slate-400 bg-slate-800 border-slate-700';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-100">Service Map & Distributed Topology</h1>
            <Badge variant="info">OpenTelemetry Traces</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time inter-service telemetry graph correlated with Kubernetes pod health & Isolation Forest anomaly flags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/80 border border-slate-800 rounded-lg">
            <Search className="w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-xs text-slate-200 placeholder-slate-600 outline-none w-32"
            />
          </div>

          <div className="flex items-center bg-slate-900/80 border border-slate-800 rounded-lg p-0.5 text-xs">
            {(['all', 'healthy', 'degraded', 'unhealthy'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setFilterHealth(filter)}
                className={`px-2.5 py-1 rounded capitalize font-medium transition-all ${
                  filterHealth === filter
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Canvas & Details Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Topology Graph */}
        <div className="lg:col-span-2">
          <Card className="p-5 relative min-h-[500px] flex flex-col justify-between overflow-hidden bg-slate-950/70">
            {/* Legend & Summary */}
            <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-slate-800/60 z-10">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Healthy (4)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Degraded (1)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" /> Anomalous / Unhealthy (1)
                </span>
              </div>
              <span className="text-slate-500 flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" /> Trace Span Rate: 4.8k spans/sec
              </span>
            </div>

            {/* SVG Connecting Edges */}
            <div className="relative my-4 h-[420px] w-full">
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                <defs>
                  <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#0284c7" />
                  </marker>
                  <marker id="arrow-error" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#f43f5e" />
                  </marker>
                  <marker id="arrow-amber" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#f59e0b" />
                  </marker>
                </defs>

                {/* Gateway -> Auth */}
                <path d="M 190 200 C 260 180, 290 120, 360 110" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" fill="none" opacity="0.6" />
                {/* Gateway -> Order */}
                <path d="M 210 215 C 270 220, 310 230, 375 235" stroke="#f59e0b" strokeWidth="2.5" fill="none" opacity="0.8" />
                {/* Order -> Payment (Anomalous) */}
                <path d="M 480 230 C 530 200, 570 160, 630 150" stroke="#f43f5e" strokeWidth="3" strokeDasharray="6 3" fill="none" opacity="0.9" />
                {/* Order -> Inventory */}
                <path d="M 490 245 C 540 255, 570 270, 630 280" stroke="#38bdf8" strokeWidth="2" fill="none" opacity="0.6" />
                {/* Order -> Notification */}
                <path d="M 470 265 C 520 310, 560 360, 630 395" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" fill="none" opacity="0.5" />
              </svg>

              {/* Service Nodes */}
              {serviceNodes.map((node) => {
                const isSelected = node.id === selectedServiceId;
                const isFilteredOut = !filteredNodes.some((f) => f.id === node.id);

                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedServiceId(node.id)}
                    style={{ left: `${(node.x / 800) * 88}%`, top: `${(node.y / 480) * 80}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 p-3 rounded-xl border backdrop-blur-md transition-all duration-300 text-left z-10 w-44 shadow-lg ${
                      getHealthBorder(node.health)
                    } ${
                      isSelected
                        ? 'bg-slate-900 border-sky-400 ring-2 ring-sky-500/50 scale-105 shadow-sky-500/20'
                        : 'bg-slate-900/90 hover:bg-slate-850 hover:scale-102'
                    } ${isFilteredOut ? 'opacity-30' : 'opacity-100'}`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="font-semibold text-xs text-slate-100 truncate">{node.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono border ${getHealthColor(node.health)}`}>
                        {node.health}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 truncate mb-2">{node.tier}</p>

                    <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 pt-1.5 border-t border-slate-800">
                      <div>
                        <span className="text-slate-500 block">P99:</span>
                        <span className={node.latency > 150 ? 'text-rose-400 font-semibold' : 'text-slate-300'}>
                          {node.latency} ms
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Errors:</span>
                        <span className={node.errorRate > 1.0 ? 'text-rose-400 font-semibold' : 'text-slate-300'}>
                          {node.errorRate}%
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom quick stats */}
            <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Network className="w-4 h-4 text-sky-400" />
                <span>6 Microservices · 5 Directed Dependencies · 18 Kubernetes Pods</span>
              </div>
              <span className="text-emerald-400 text-[11px] font-mono">OpenTelemetry v1.28 + Jaeger Spans</span>
            </div>
          </Card>
        </div>

        {/* Selected Service Detailed Inspection Sidebar */}
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-slate-100">{selectedNode.name}</h3>
                <p className="text-xs text-slate-400">{selectedNode.tier}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded font-medium border ${getHealthColor(selectedNode.health)}`}>
                {selectedNode.health.toUpperCase()}
              </span>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-xs text-slate-500 block">P99 Latency</span>
                <span className="text-base font-bold text-slate-100">{selectedNode.latency} ms</span>
                <span className="text-[10px] text-slate-500 block">SLO target: &lt; 100ms</span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-xs text-slate-500 block">Throughput</span>
                <span className="text-base font-bold text-slate-100">{selectedNode.throughput}</span>
                <span className="text-[10px] text-slate-500 block">requests/sec</span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-xs text-slate-500 block">Error Rate</span>
                <span className={`text-base font-bold ${selectedNode.errorRate > 1 ? 'text-rose-400' : 'text-slate-100'}`}>
                  {selectedNode.errorRate}%
                </span>
                <span className="text-[10px] text-slate-500 block">Threshold: &lt; 0.5%</span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-xs text-slate-500 block">Running Pods</span>
                <span className="text-base font-bold text-slate-100">{selectedNode.podCount}</span>
                <span className="text-[10px] text-emerald-400 block">Managed by ReplicaSet</span>
              </div>
            </div>

            {/* AIOps Anomaly Alerts for this Service */}
            <div className="mb-4">
              <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                AIOps Correlated Anomalies ({selectedAnomalies.length})
              </h4>
              {selectedAnomalies.length > 0 ? (
                <div className="space-y-2">
                  {selectedAnomalies.map((anom) => (
                    <div key={anom.id} className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-rose-300 mb-1">
                        <span>Isolation Forest Score: {anom.score}</span>
                        <Badge variant="error">{anom.severity}</Badge>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">{anom.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>No active machine learning anomalies detected.</span>
                </div>
              )}
            </div>

            {/* Correlated Pods */}
            <div>
              <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
                <Layers className="w-3.5 h-3.5 text-sky-400" />
                Underlying Kubernetes Pods
              </h4>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {selectedPods.length > 0 ? (
                  selectedPods.map((pod) => (
                    <div key={pod.id} className="flex items-center justify-between p-2 rounded bg-slate-900/40 border border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-200 font-mono text-[11px] block">{pod.name}</span>
                        <span className="text-slate-500 text-[10px]">Node: {pod.node_name || 'auto'}</span>
                      </div>
                      <div className="text-right">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                          pod.status === 'running' ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'
                        }`}>
                          {pod.status}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">CPU {pod.cpu_usage}%</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-500 italic p-2">
                    Pod replica telemetry synced from Kubernetes API.
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
