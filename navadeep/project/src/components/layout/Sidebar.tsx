import {
  LayoutDashboard,
  Activity,
  Brain,
  Bell,
  Boxes,
  Network,
  TrendingUp,
  BarChart3,
  Waves,
} from 'lucide-react';
import type { ViewKey } from '@/lib/types';

interface SidebarProps {
  activeView: ViewKey;
  onViewChange: (view: ViewKey) => void;
  alertCount: number;
  anomalyCount: number;
}

const navItems: { key: ViewKey; label: string; icon: typeof LayoutDashboard; badge?: 'alerts' | 'anomalies' }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'realtime', label: 'Real-Time Monitoring', icon: Activity },
  { key: 'anomalies', label: 'Anomaly Detection', icon: Brain, badge: 'anomalies' },
  { key: 'alerts', label: 'Alerts', icon: Bell, badge: 'alerts' },
  { key: 'resources', label: 'K8s Resources', icon: Boxes },
  { key: 'service-map', label: 'Service Map', icon: Network },
  { key: 'trends', label: 'Historical Trends', icon: TrendingUp },
  { key: 'grafana', label: 'Grafana', icon: BarChart3 },
];

export function Sidebar({ activeView, onViewChange, alertCount, anomalyCount }: SidebarProps) {
  return (
    <aside className="w-64 bg-slate-950/80 border-r border-slate-800/60 flex flex-col h-screen sticky top-0 backdrop-blur-xl z-30">
      <div className="px-5 py-5 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <Waves className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-100 tracking-tight">AIOps Sentinel</h1>
            <p className="text-xs text-slate-500">K8s Anomaly Detection</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.key;
          const badgeCount = item.badge === 'alerts' ? alertCount : item.badge === 'anomalies' ? anomalyCount : 0;
          return (
            <button
              key={item.key}
              onClick={() => onViewChange(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group ${
                active
                  ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-sky-400 rounded-r-full" />
              )}
              <Icon className={`w-4 h-4 ${active ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="flex-1 text-left">{item.label}</span>
              {badgeCount > 0 && (
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                  item.badge === 'alerts' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                }`}>
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-800/60">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-slate-500">Prometheus connected</span>
        </div>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
          <span className="text-xs text-slate-500">OpenTelemetry active</span>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-violet-500" />
          <span className="text-xs text-slate-500">Isolation Forest v2</span>
        </div>
      </div>
    </aside>
  );
}
