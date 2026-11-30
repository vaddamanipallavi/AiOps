import { Search, RefreshCw, Pause, Play, Filter, Globe } from 'lucide-react';
import { useNow } from '@/lib/liveData';

interface TopBarProps {
  title: string;
  subtitle?: string;
  isLive: boolean;
  onToggleLive: () => void;
  onRefresh?: () => void;
}

export function TopBar({ title, subtitle, isLive, onToggleLive, onRefresh }: TopBarProps) {
  const now = useNow(1000);

  return (
    <header className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/60 px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-slate-900/60 border border-slate-800 rounded-lg">
            <Search className="w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search resources, metrics..."
              className="bg-transparent text-sm text-slate-300 placeholder-slate-600 outline-none w-56"
            />
          </div>

          <button className="hidden md:flex items-center gap-2 px-3 py-2 bg-slate-900/60 border border-slate-800 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-all">
            <Filter className="w-4 h-4" />
            <span>Filter</span>
          </button>

          <div className="hidden lg:flex items-center gap-2 px-3 py-2 bg-slate-900/60 border border-slate-800 rounded-lg">
            <Globe className="w-4 h-4 text-slate-500" />
            <span className="text-sm text-slate-400 tabular-nums">
              {new Date(now).toLocaleTimeString('en-US', { hour12: false })}
            </span>
          </div>

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="p-2 bg-slate-900/60 border border-slate-800 rounded-lg text-slate-400 hover:text-sky-400 hover:border-slate-700 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onToggleLive}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
              isLive
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:border-slate-700'
            }`}
          >
            {isLive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isLive ? 'Live' : 'Paused'}</span>
            {isLive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
          </button>
        </div>
      </div>
    </header>
  );
}
