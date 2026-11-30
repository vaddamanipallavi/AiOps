import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', hover = false, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-slate-900/60 border border-slate-800 rounded-xl backdrop-blur-sm ${hover ? 'transition-all duration-300 hover:border-slate-700 hover:bg-slate-900/80 cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
