import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`bg-card text-card-foreground border border-border rounded-xl p-6 shadow-xs min-w-0 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
