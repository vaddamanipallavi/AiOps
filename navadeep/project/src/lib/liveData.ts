import { useEffect, useRef, useState, useCallback } from 'react';
import type { TimeSeriesPoint, MetricSeries } from './types';
import { generateTimeSeries } from './utils';

export interface LiveMetric {
  name: string;
  unit: string;
  value: number;
  points: TimeSeriesPoint[];
  history: number[];
}

export interface LiveClusterData {
  cpu: LiveMetric;
  memory: LiveMetric;
  networkIn: LiveMetric;
  networkOut: LiveMetric;
  requestRate: LiveMetric;
  errorRate: LiveMetric;
  podCount: number;
  healthyPods: number;
  activePods: number;
}

const MAX_POINTS = 60;

function createMetric(name: string, unit: string, base: number, variance: number, spikeChance = 0.03): LiveMetric {
  const points = generateTimeSeries(base, variance, MAX_POINTS, spikeChance);
  return {
    name,
    unit,
    value: points[points.length - 1].value,
    points,
    history: points.map((p) => p.value),
  };
}

function tickMetric(metric: LiveMetric, base: number, variance: number, spikeChance = 0.03): LiveMetric {
  const noise = (Math.random() - 0.5) * variance;
  let value = base + noise;
  const isSpike = Math.random() < spikeChance;
  if (isSpike) {
    value += (Math.random() - 0.3) * variance * 3;
  }
  value = Math.max(0, value);
  const newPoint: TimeSeriesPoint = {
    timestamp: Date.now(),
    value,
    isAnomaly: isSpike,
  };
  const points = [...metric.points.slice(-(MAX_POINTS - 1)), newPoint];
  const history = [...metric.history.slice(-(MAX_POINTS - 1)), value];
  return { ...metric, value, points, history };
}

export function useLiveClusterData(intervalMs = 3000): LiveClusterData & { isLive: boolean } {
  const [isLive, setIsLive] = useState(true);
  const [data, setData] = useState<LiveClusterData>(() => ({
    cpu: createMetric('CPU Usage', '%', 52, 15, 0.04),
    memory: createMetric('Memory Usage', '%', 64, 8, 0.02),
    networkIn: createMetric('Network In', 'MB/s', 125, 40, 0.05),
    networkOut: createMetric('Network Out', 'MB/s', 89, 30, 0.05),
    requestRate: createMetric('Request Rate', 'req/s', 1850, 400, 0.06),
    errorRate: createMetric('Error Rate', '%', 0.3, 0.2, 0.08),
    podCount: 23,
    healthyPods: 20,
    activePods: 22,
  }));

  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    if (!isLive) return;
    const id = setInterval(() => {
      const d = dataRef.current;
      setData({
        cpu: tickMetric(d.cpu, 52, 15, 0.04),
        memory: tickMetric(d.memory, 64, 8, 0.02),
        networkIn: tickMetric(d.networkIn, 125, 40, 0.05),
        networkOut: tickMetric(d.networkOut, 89, 30, 0.05),
        requestRate: tickMetric(d.requestRate, 1850, 400, 0.06),
        errorRate: tickMetric(d.errorRate, 0.3, 0.2, 0.08),
        podCount: 23,
        healthyPods: 20 + Math.floor(Math.random() * 3),
        activePods: 22,
      });
    }, intervalMs);
    return () => clearInterval(id);
  }, [isLive, intervalMs]);

  const toggleLive = useCallback(() => setIsLive((v) => !v), []);

  return { ...data, isLive, toggleLive: isLive as never } as LiveClusterData & { isLive: boolean; toggleLive: () => void };
}

export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
