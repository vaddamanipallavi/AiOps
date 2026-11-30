import { useMemo } from 'react';

interface ScatterPoint {
  x: number;
  y: number;
  label?: string;
  isAnomaly?: boolean;
  size?: number;
}

interface ScatterPlotProps {
  points: ScatterPoint[];
  xLabel?: string;
  yLabel?: string;
  height?: number;
  xUnit?: string;
  yUnit?: string;
  highlightThreshold?: number;
}

export function ScatterPlot({
  points,
  xLabel = 'X',
  yLabel = 'Y',
  height = 300,
  xUnit = '',
  yUnit = '',
}: ScatterPlotProps) {
  const width = 800;
  const padding = { top: 20, right: 20, bottom: 40, left: 55 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const { xScale, yScale, xTicks, yTicks } = useMemo(() => {
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const xMin = Math.min(...xs, 0);
    const xMax = Math.max(...xs) * 1.05;
    const yMin = Math.min(...ys, 0);
    const yMax = Math.max(...ys) * 1.05;
    const xRange = xMax - xMin || 1;
    const yRange = yMax - yMin || 1;

    const xScale = (v: number) => padding.left + ((v - xMin) / xRange) * chartW;
    const yScale = (v: number) => padding.top + chartH - ((v - yMin) / yRange) * chartH;

    const xTicks = Array.from({ length: 5 }, (_, i) => {
      const v = xMin + (xRange * i) / 4;
      return { value: v, x: xScale(v) };
    });
    const yTicks = Array.from({ length: 5 }, (_, i) => {
      const v = yMin + (yRange * i) / 4;
      return { value: v, y: yScale(v) };
    });

    return { xScale, yScale, xTicks, yTicks };
  }, [points, chartW, chartH, padding.left, padding.top]);

  return (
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
            {t.value < 10 ? t.value.toFixed(1) : t.value.toFixed(0)}{yUnit}
          </text>
        </g>
      ))}

      {xTicks.map((t, i) => (
        <text
          key={`xt-${i}`}
          x={t.x}
          y={height - padding.bottom + 18}
          textAnchor="middle"
          className="fill-slate-500"
          style={{ fontSize: '10px', fontFamily: 'monospace' }}
        >
          {t.value < 10 ? t.value.toFixed(1) : t.value.toFixed(0)}{xUnit}
        </text>
      ))}

      <text
        x={width / 2}
        y={height - 2}
        textAnchor="middle"
        className="fill-slate-400"
        style={{ fontSize: '11px', fontWeight: 600 }}
      >
        {xLabel}
      </text>
      <text
        x={14}
        y={height / 2}
        textAnchor="middle"
        className="fill-slate-400"
        style={{ fontSize: '11px', fontWeight: 600, transform: `rotate(-90deg)`, transformOrigin: `${14}px ${height / 2}px` }}
      >
        {yLabel}
      </text>

      {points.map((p, i) => {
        const cx = xScale(p.x);
        const cy = yScale(p.y);
        const r = p.size || 4;
        if (p.isAnomaly) {
          return (
            <g key={`p-${i}`}>
              <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke="#f43f5e" strokeWidth="1" opacity="0.3" />
              <circle cx={cx} cy={cy} r={r + 3} fill="none" stroke="#f43f5e" strokeWidth="1.5" opacity="0.5" />
              <circle cx={cx} cy={cy} r={r} fill="#f43f5e" opacity="0.9" />
            </g>
          );
        }
        return (
          <circle
            key={`p-${i}`}
            cx={cx}
            cy={cy}
            r={r}
            fill="#38bdf8"
            opacity="0.5"
            className="transition-opacity hover:opacity-100"
          />
        );
      })}
    </svg>
  );
}
