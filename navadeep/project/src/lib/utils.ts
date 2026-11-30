import type { TimeSeriesPoint, MetricSeries } from './types';

export function formatNumber(n: number, decimals = 1): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(decimals)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(decimals)}K`;
  return n.toFixed(decimals);
}

export function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

export function formatTimeShort(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatRelativeTime(isoString: string): string {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seedRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function generateTimeSeries(
  baseValue: number,
  variance: number,
  count: number,
  spikeChance = 0.05,
  spikeMagnitude = 3,
): TimeSeriesPoint[] {
  const points: TimeSeriesPoint[] = [];
  const now = Date.now();
  const interval = 5000;
  let value = baseValue;
  for (let i = count - 1; i >= 0; i--) {
    const noise = (Math.random() - 0.5) * variance;
    value = baseValue + noise;
    const isSpike = Math.random() < spikeChance;
    if (isSpike) {
      value += (Math.random() - 0.3) * variance * spikeMagnitude;
    }
    points.push({
      timestamp: now - i * interval,
      value: Math.max(0, value),
      isAnomaly: isSpike,
    });
  }
  return points;
}

export function generateMultiSeries(
  configs: { name: string; unit: string; base: number; variance: number }[],
  count: number,
): MetricSeries[] {
  return configs.map((c) => ({
    name: c.name,
    unit: c.unit,
    points: generateTimeSeries(c.base, c.variance, count),
  }));
}

export function getSeverityColor(severity: string): { bg: string; text: string; border: string; dot: string } {
  switch (severity) {
    case 'critical':
      return { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30', dot: 'bg-red-500' };
    case 'high':
      return { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30', dot: 'bg-orange-500' };
    case 'medium':
      return { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', dot: 'bg-amber-500' };
    case 'low':
      return { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/30', dot: 'bg-sky-500' };
    default:
      return { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/30', dot: 'bg-slate-500' };
  }
}

export function getStatusColor(status: string): { bg: string; text: string; dot: string } {
  switch (status) {
    case 'running':
    case 'healthy':
    case 'resolved':
      return { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-500' };
    case 'degraded':
    case 'pending':
    case 'acknowledged':
      return { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-500' };
    case 'unhealthy':
    case 'failed':
    case 'crashloop':
    case 'active':
      return { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-500' };
    case 'terminating':
      return { bg: 'bg-purple-500/10', text: 'text-purple-400', dot: 'bg-purple-500' };
    default:
      return { bg: 'bg-slate-500/10', text: 'text-slate-400', dot: 'bg-slate-500' };
  }
}

export function getHealthColor(health: string): string {
  switch (health) {
    case 'healthy': return 'text-emerald-400';
    case 'degraded': return 'text-amber-400';
    case 'unhealthy': return 'text-red-400';
    default: return 'text-slate-400';
  }
}
