import { useMemo } from 'react';
import type { TimeSeriesPoint } from '@/lib/types';

interface SparklineProps {
  points: TimeSeriesPoint[];
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  showAnomalies?: boolean;
}

export function Sparkline({
  points,
  width = 120,
  height = 36,
  color = '#38bdf8',
  strokeWidth = 1.5,
  showAnomalies = true,
}: SparklineProps) {
  const { pathData, anomalyPoints } = useMemo(() => {
    if (points.length === 0) return { pathData: '', anomalyPoints: [] };
    const values = points.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const stepX = width / Math.max(points.length - 1, 1);
    const coords = points.map((p, i) => ({
      x: i * stepX,
      y: height - ((p.value - min) / range) * (height - 4) - 2,
      isAnomaly: p.isAnomaly,
    }));
    const pathData = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`)
      .join(' ');
    const anomalyPoints = coords.filter((c) => c.isAnomaly);
    return { pathData, anomalyPoints };
  }, [points, width, height]);

  if (!pathData) return null;

  return (
    <svg width={width} height={height} className="inline-block">
      <path d={pathData} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      {showAnomalies &&
        anomalyPoints.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="2" fill="#f43f5e" />
        ))}
    </svg>
  );
}
