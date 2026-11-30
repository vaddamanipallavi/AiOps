import { useMemo } from 'react';
import type { TimeSeriesPoint } from '@/lib/types';

interface MultiLineChartProps {
  series: { name: string; points: TimeSeriesPoint[]; color: string }[];
  height?: number;
  unit?: string;
  showLegend?: boolean;
}

export function MultiLineChart({ series, height = 240, unit = '', showLegend = true }: MultiLineChartProps) {
  const width = 800;
  const padding = { top: 16, right: 16, bottom: 28, left: 48 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom - (showLegend ? 24 : 0);

  const { paths, yTicks, xTicks } = useMemo(() => {
    if (series.length === 0 || series[0].points.length === 0) {
      return { paths: [], yTicks: [], xTicks: [] };
    }
    const allValues = series.flatMap((s) => s.points.map((p) => p.value));
    const min = Math.min(...allValues, 0);
    const max = Math.max(...allValues) * 1.1;
    const range = max - min || 1;
    const pointCount = series[0].points.length;
    const stepX = chartW / Math.max(pointCount - 1, 1);

    const paths = series.map((s) => {
      const pathData = s.points
        .map((p, i) => {
          const x = padding.left + i * stepX;
          const y = padding.top + chartH - ((p.value - min) / range) * chartH;
          return `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
        })
        .join(' ');
      return { name: s.name, color: s.color, pathData };
    });

    const yTickCount = 5;
    const yTicks = Array.from({ length: yTickCount }, (_, i) => {
      const v = min + (range * i) / (yTickCount - 1);
      const y = padding.top + chartH - ((v - min) / range) * chartH;
      return { value: v, y };
    });

    const xTickCount = Math.min(6, pointCount);
    const xTicks = Array.from({ length: xTickCount }, (_, i) => {
      const idx = Math.floor((i * (pointCount - 1)) / (xTickCount - 1));
      const ts = series[0].points[idx].timestamp;
      const d = new Date(ts);
      return {
        label: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
        x: padding.left + idx * stepX,
      };
    });

    return { paths, yTicks, xTicks };
  }, [series, chartW, chartH, padding.left, padding.top]);

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
        {yTicks.map((t, i) => (
          <g key={`yg-${i}`}>
            <line
              x1={padding.left}
              y1={t.y}
              x2={width - padding.right}
              y2={t.y}
              stroke="rgba(148, 163, 184, 0.08)"
              strokeWidth="1"
            />
            <text
              x={padding.left - 8}
              y={t.y + 4}
              textAnchor="end"
              className="fill-slate-500"
              style={{ fontSize: '10px', fontFamily: 'monospace' }}
            >
              {t.value < 10 ? t.value.toFixed(1) : t.value.toFixed(0)}{unit}
            </text>
          </g>
        ))}

        {xTicks.map((t, i) => (
          <text
            key={`xt-${i}`}
            x={t.x}
            y={height - (showLegend ? 30 : 10)}
            textAnchor="middle"
            className="fill-slate-500"
            style={{ fontSize: '10px', fontFamily: 'monospace' }}
          >
            {t.label}
          </text>
        ))}

        {paths.map((p) => (
          <path
            key={p.name}
            d={p.pathData}
            fill="none"
            stroke={p.color}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            style={{ transition: 'd 0.3s ease' }}
          />
        ))}
      </svg>

      {showLegend && (
        <div className="flex flex-wrap gap-4 justify-center mt-1">
          {series.map((s) => (
            <div key={s.name} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-xs text-slate-400">{s.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
