import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'critical';
  dot?: boolean;
  className?: string;
}

const variants: Record<string, string> = {
  default: 'bg-slate-700/30 text-slate-400 border-slate-600/30',
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  error: 'bg-red-500/10 text-red-400 border-red-500/30',
  info: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
  critical: 'bg-red-500/15 text-red-400 border-red-500/40',
};

const dotColors: Record<string, string> = {
  default: 'bg-slate-400',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
  info: 'bg-sky-500',
  critical: 'bg-red-500',
};

export function Badge({ children, variant = 'default', dot = false, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]} ${variant === 'critical' || variant === 'error' ? 'animate-pulse' : ''}`} />
      )}
      {children}
    </span>
  );
}
