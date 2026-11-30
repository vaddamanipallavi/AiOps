import {
  Cpu, MemoryStick, Network, Activity, AlertCircle, Zap, Server, Layers,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { AreaChart } from '@/components/charts/AreaChart';
import { MultiLineChart } from '@/components/charts/MultiLineChart';
import { useLiveClusterData } from '@/lib/liveData';
import { detectAnomalies } from '@/lib/isolationForest';
import { generateTimeSeries, formatNumber } from '@/lib/utils';
import { useMemo } from 'react';
import type { TimeSeriesPoint } from '@/lib/types';

export function RealtimeView() {
  const live = useLiveClusterData(2000);

  const cpuResult = useMemo(() => detectAnomalies(live.cpu.points, 0.62), [live.cpu.points]);
  const memResult = useMemo(() => detectAnomalies(live.memory.points, 0.62), [live.memory.points]);
  const netInResult = useMemo(() => detectAnomalies(live.networkIn.points, 0.62), [live.networkIn.points]);
  const errorResult = useMemo(() => detectAnomalies(live.errorRate.points, 0.62), [live.errorRate.points]);
  const requestResult = useMemo(() => detectAnomalies(live.requestRate.points, 0.62), [live.requestRate.points]);

  const multiSeries = useMemo(
    () => [
      { name: 'CPU %', points: live.cpu.points, color: '#38bdf8' },
      { name: 'Memory %', points: live.memory.points, color: '#a78bfa' },
    ],
    [live.cpu.points, live.memory.points],
  );

  return (
    <div className="p-6 space-y-6">
      {/* Live stat row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="CPU" value={live.cpu.value.toFixed(1)} unit="%" icon={<Cpu className="w-4 h-4" />} accentColor="#38bdf8" sublabel={`${cpuResult.anomalyCount} anomalies`} />
        <StatCard label="Memory" value={live.memory.value.toFixed(1)} unit="%" icon={<MemoryStick className="w-4 h-4" />} accentColor="#a78bfa" sublabel={`${memResult.anomalyCount} anomalies`} />
        <StatCard label="Net In" value={formatNumber(live.networkIn.value)} unit="MB/s" icon={<Network className="w-4 h-4" />} accentColor="#34d399" sublabel={`${netInResult.anomalyCount} anomalies`} />
        <StatCard label="Net Out" value={formatNumber(live.networkOut.value)} unit="MB/s" icon={<Network className="w-4 h-4" />} accentColor="#22d3ee" />
        <StatCard label="Requests" value={formatNumber(live.requestRate.value)} unit="rps" icon={<Activity className="w-4 h-4" />} accentColor="#fbbf24" sublabel={`${requestResult.anomalyCount} anomalies`} />
        <StatCard label="Errors" value={live.errorRate.value.toFixed(2)} unit="%" icon={<AlertCircle className="w-4 h-4" />} accentColor="#f43f5e" sublabel={`${errorResult.anomalyCount} anomalies`} />
      </div>

      {/* Main charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-slate-200">CPU Usage · Prometheus</h3>
            </div>
            <div className="flex items-center gap-2">
              {cpuResult.anomalyCount > 0 && <Badge variant="error" dot>{cpuResult.anomalyCount} anomalies</Badge>}
              <Badge variant="info" dot>Live</Badge>
            </div>
          </div>
          <AreaChart points={live.cpu.points} height={220} color="#38bdf8" fillColor="rgba(56, 189, 248, 0.12)" unit="%" />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800/50">
            <div className="text-xs text-slate-500">
              <span className="text-slate-400">Anomaly threshold:</span> score ≥ {cpuResult.threshold.toFixed(2)}
            </div>
            <div className="text-xs text-slate-500">
              <span className="text-slate-400">Samples:</span> {live.cpu.points.length}
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MemoryStick className="w-4 h-4 text-violet-400" />
              <h3 className="text-sm font-semibold text-slate-200">Memory Usage · Prometheus</h3>
            </div>
            <div className="flex items-center gap-2">
              {memResult.anomalyCount > 0 && <Badge variant="error" dot>{memResult.anomalyCount} anomalies</Badge>}
              <Badge variant="info" dot>Live</Badge>
            </div>
          </div>
          <AreaChart points={live.memory.points} height={220} color="#a78bfa" fillColor="rgba(167, 139, 250, 0.12)" unit="%" />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800/50">
            <div className="text-xs text-slate-500">
              <span className="text-slate-400">Anomaly threshold:</span> score ≥ {memResult.threshold.toFixed(2)}
            </div>
            <div className="text-xs text-slate-500">
              <span className="text-slate-400">Samples:</span> {live.memory.points.length}
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-slate-200">Network I/O · Prometheus</h3>
            </div>
            <div className="flex items-center gap-2">
              {netInResult.anomalyCount > 0 && <Badge variant="warning" dot>{netInResult.anomalyCount} anomalies</Badge>}
              <Badge variant="info" dot>Live</Badge>
            </div>
          </div>
          <AreaChart points={live.networkIn.points} height={220} color="#34d399" fillColor="rgba(52, 211, 153, 0.12)" unit="" />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800/50">
            <div className="text-xs text-slate-500">
              <span className="text-slate-400">In:</span> {formatNumber(live.networkIn.value)} MB/s ·
              <span className="text-slate-400 ml-1">Out:</span> {formatNumber(live.networkOut.value)} MB/s
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-semibold text-slate-200">Error Rate · OpenTelemetry</h3>
            </div>
            <div className="flex items-center gap-2">
              {errorResult.anomalyCount > 0 && <Badge variant="critical" dot>{errorResult.anomalyCount} anomalies</Badge>}
              <Badge variant="info" dot>Live</Badge>
            </div>
          </div>
          <AreaChart points={live.errorRate.points} height={220} color="#f43f5e" fillColor="rgba(244, 63, 94, 0.12)" unit="%" />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800/50">
            <div className="text-xs text-slate-500">
              <span className="text-slate-400">Current:</span> {live.errorRate.value.toFixed(2)}%
            </div>
            <div className="text-xs text-slate-500">
              <span className="text-slate-400">Model:</span> Isolation Forest
            </div>
          </div>
        </Card>
      </div>

      {/* Request rate full width + multi-series overlay */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-slate-200">Request Rate · Prometheus</h3>
            </div>
            <div className="flex items-center gap-2">
              {requestResult.anomalyCount > 0 && <Badge variant="warning" dot>{requestResult.anomalyCount} anomalies</Badge>}
              <Badge variant="info" dot>Live</Badge>
            </div>
          </div>
          <AreaChart points={live.requestRate.points} height={200} color="#fbbf24" fillColor="rgba(251, 191, 36, 0.12)" unit="" />
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-slate-200">CPU vs Memory Overlay</h3>
            </div>
            <Badge variant="info" dot>Live</Badge>
          </div>
          <MultiLineChart series={multiSeries} height={200} unit="%" />
        </Card>
      </div>

      {/* Telemetry sources */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Server className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-200">Telemetry Pipeline Status</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Prometheus', status: 'Connected', detail: 'Scraping 23 targets', color: 'emerald' },
            { name: 'OpenTelemetry', status: 'Active', detail: '7 services instrumented', color: 'sky' },
            { name: 'Isolation Forest', status: 'Running', detail: '100 trees · 256 sample', color: 'violet' },
            { name: 'Grafana', status: 'Linked', detail: '12 dashboards', color: 'amber' },
          ].map((src) => (
            <div key={src.name} className="p-4 bg-slate-800/20 rounded-lg border border-slate-800/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-300">{src.name}</span>
                <div className={`w-2 h-2 rounded-full bg-${src.color}-500 animate-pulse`} />
              </div>
              <div className={`text-xs text-${src.color}-400 mb-1`}>{src.status}</div>
              <div className="text-xs text-slate-500">{src.detail}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
