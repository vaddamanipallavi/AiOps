import type { ReactNode } from 'react';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  trend?: { value: number; positive?: boolean };
  sparkline?: ReactNode;
  accentColor?: string;
  sublabel?: string;
}

export function StatCard({ label, value, unit, icon, trend, sparkline, accentColor = '#38bdf8', sublabel }: StatCardProps) {
  return (
    <Card hover className="p-5 group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          {icon && (
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
              style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
            >
              {icon}
            </div>
          )}
          <span className="text-sm text-slate-400 font-medium">{label}</span>
        </div>
        {trend && (
          <span className={`text-xs font-semibold ${trend.positive ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend.positive ? '↑' : '↓'} {Math.abs(trend.value).toFixed(1)}%
          </span>
        )}
      </div>
      <div className="flex items-end justify-between">
        <div>
          <div className="text-3xl font-bold text-slate-100 tabular-nums">
            {value}
            {unit && <span className="text-lg font-normal text-slate-500 ml-1">{unit}</span>}
          </div>
          {sublabel && <div className="text-xs text-slate-500 mt-1">{sublabel}</div>}
        </div>
        {sparkline && <div className="opacity-70 group-hover:opacity-100 transition-opacity">{sparkline}</div>}
      </div>
    </Card>
  );
}
