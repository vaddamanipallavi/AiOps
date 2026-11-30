import { useMemo } from 'react';

interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  height?: number;
  unit?: string;
  maxValue?: number;
}

export function BarChart({ data, height = 240, unit = '', maxValue }: BarChartProps) {
  const width = 800;
  const padding = { top: 16, right: 12, bottom: 40, left: 48 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const { bars, yTicks } = useMemo(() => {
    const values = data.map((d) => d.value);
    const max = maxValue || Math.max(...values, 1) * 1.15;
    const barWidth = chartW / data.length;
    const barPadding = barWidth * 0.2;

    const bars = data.map((d, i) => {
      const h = (d.value / max) * chartH;
      return {
        x: padding.left + i * barWidth + barPadding / 2,
        y: padding.top + chartH - h,
        width: barWidth - barPadding,
        height: h,
        color: d.color || '#38bdf8',
        label: d.label,
        value: d.value,
      };
    });

    const yTicks = Array.from({ length: 5 }, (_, i) => {
      const v = (max * i) / 4;
      const y = padding.top + chartH - (v / max) * chartH;
      return { value: v, y };
    });

    return { bars, yTicks };
  }, [data, chartW, chartH, padding.left, padding.top, maxValue]);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
      {yTicks.map((t, i) => (
        <g key={`y-${i}`}>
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

      {bars.map((b, i) => (
        <g key={`b-${i}`}>
          <rect
            x={b.x}
            y={b.y}
            width={b.width}
            height={b.height}
            fill={b.color}
            rx="3"
            opacity="0.85"
            style={{ transition: 'all 0.4s ease' }}
          />
          <text
            x={b.x + b.width / 2}
            y={height - padding.bottom + 16}
            textAnchor="middle"
            className="fill-slate-400"
            style={{ fontSize: '10px' }}
          >
            {b.label.length > 12 ? b.label.slice(0, 11) + '…' : b.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
