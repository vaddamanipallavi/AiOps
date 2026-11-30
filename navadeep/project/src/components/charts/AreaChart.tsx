import { useMemo } from 'react';
import type { TimeSeriesPoint } from '@/lib/types';
import { formatTimeShort } from '@/lib/utils';

interface AreaChartProps {
  points: TimeSeriesPoint[];
  height?: number;
  color?: string;
  fillColor?: string;
  showAxis?: boolean;
  showGrid?: boolean;
  unit?: string;
  animate?: boolean;
}

export function AreaChart({
  points,
  height = 200,
  color = '#38bdf8',
  fillColor = 'rgba(56, 189, 248, 0.15)',
  showAxis = true,
  showGrid = true,
  unit = '',
  animate = true,
}: AreaChartProps) {
  const width = 800;
  const padding = { top: 10, right: 12, bottom: showAxis ? 28 : 8, left: showAxis ? 48 : 8 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const { pathData, areaPath, yTicks, xTicks, anomalyPoints } = useMemo(() => {
    if (points.length === 0) {
      return { pathData: '', areaPath: '', yTicks: [], xTicks: [], anomalyPoints: [] };
    }
    const values = points.map((p) => p.value);
    const min = Math.min(...values, 0);
    const max = Math.max(...values) * 1.1;
    const range = max - min || 1;

    const stepX = chartW / Math.max(points.length - 1, 1);

    const coords = points.map((p, i) => ({
      x: padding.left + i * stepX,
      y: padding.top + chartH - ((p.value - min) / range) * chartH,
      point: p,
    }));

    const pathData = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`)
      .join(' ');

    const areaPath =
      `M ${coords[0].x.toFixed(2)} ${(padding.top + chartH).toFixed(2)} ` +
      coords.map((c) => `L ${c.x.toFixed(2)} ${c.y.toFixed(2)}`).join(' ') +
      ` L ${coords[coords.length - 1].x.toFixed(2)} ${(padding.top + chartH).toFixed(2)} Z`;

    const yTickCount = 5;
    const yTicks = Array.from({ length: yTickCount }, (_, i) => {
      const v = min + (range * i) / (yTickCount - 1);
      const y = padding.top + chartH - ((v - min) / range) * chartH;
      return { value: v, y };
    });

    const xTickCount = Math.min(6, points.length);
    const xTicks = Array.from({ length: xTickCount }, (_, i) => {
      const idx = Math.floor((i * (points.length - 1)) / (xTickCount - 1));
      return {
        label: formatTimeShort(points[idx].timestamp),
        x: padding.left + idx * stepX,
      };
    });

    const anomalyPoints = coords.filter((c) => c.point.isAnomaly);

    return { pathData, areaPath, yTicks, xTicks, anomalyPoints };
  }, [points, chartW, chartH, padding.left, padding.top]);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      preserveAspectRatio="none"
      style={{ height }}
    >
      <defs>
        <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fillColor} />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>

      {showGrid &&
        yTicks.map((t, i) => (
          <line
            key={`g-${i}`}
            x1={padding.left}
            y1={t.y}
            x2={width - padding.right}
            y2={t.y}
            stroke="rgba(148, 163, 184, 0.08)"
            strokeWidth="1"
          />
        ))}

      {showAxis &&
        yTicks.map((t, i) => (
          <text
            key={`y-${i}`}
            x={padding.left - 8}
            y={t.y + 4}
            textAnchor="end"
            className="fill-slate-500"
            style={{ fontSize: '10px', fontFamily: 'monospace' }}
          >
            {t.value < 10 ? t.value.toFixed(1) : t.value.toFixed(0)}
            {unit}
          </text>
        ))}

      {showAxis &&
        xTicks.map((t, i) => (
          <text
            key={`x-${i}`}
            x={t.x}
            y={height - 8}
            textAnchor="middle"
            className="fill-slate-500"
            style={{ fontSize: '10px', fontFamily: 'monospace' }}
          >
            {t.label}
          </text>
        ))}

      <path d={areaPath} fill={`url(#grad-${color.replace('#', '')})`} />
      <path
        d={pathData}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        style={animate ? { transition: 'd 0.3s ease' } : undefined}
      />

      {anomalyPoints.map((p, i) => (
        <g key={`a-${i}`}>
          <circle cx={p.x} cy={p.y} r="4" fill="#f43f5e" opacity="0.9" />
          <circle cx={p.x} cy={p.y} r="8" fill="none" stroke="#f43f5e" strokeWidth="1" opacity="0.4" />
        </g>
      ))}
    </svg>
  );
}
