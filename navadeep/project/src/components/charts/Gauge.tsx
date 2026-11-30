interface GaugeProps {
  value: number;
  max?: number;
  label?: string;
  unit?: string;
  size?: number;
  thresholds?: { warning: number; critical: number };
}

export function Gauge({
  value,
  max = 100,
  label,
  unit = '%',
  size = 120,
  thresholds = { warning: 60, critical: 80 },
}: GaugeProps) {
  const radius = size / 2 - 12;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference * (1 - pct);

  const color =
    value >= thresholds.critical ? '#f43f5e' : value >= thresholds.warning ? '#f59e0b' : '#10b981';

  const startAngle = 180;
  const endAngle = 360;
  const arcStart = {
    x: cx + radius * Math.cos((startAngle * Math.PI) / 180),
    y: cy + radius * Math.sin((startAngle * Math.PI) / 180),
  };
  const arcEnd = {
    x: cx + radius * Math.cos((endAngle * Math.PI) / 180),
    y: cy + radius * Math.sin((endAngle * Math.PI) / 180),
  };

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + 8} viewBox={`0 0 ${size} ${size / 2 + 8}`}>
        <path
          d={`M ${arcStart.x} ${arcStart.y} A ${radius} ${radius} 0 0 1 ${arcEnd.x} ${arcEnd.y}`}
          fill="none"
          stroke="rgba(148, 163, 184, 0.12)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d={`M ${arcStart.x} ${arcStart.y} A ${radius} ${radius} 0 0 1 ${arcEnd.x} ${arcEnd.y}`}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease' }}
        />
      </svg>
      <div className="-mt-8 flex flex-col items-center">
        <span className="text-2xl font-bold tabular-nums" style={{ color }}>
          {value.toFixed(1)}
          <span className="text-sm font-normal text-slate-500">{unit}</span>
        </span>
        {label && <span className="text-xs text-slate-500 mt-0.5">{label}</span>}
      </div>
    </div>
  );
}
