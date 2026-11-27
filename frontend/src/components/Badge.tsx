import type { ReactNode } from 'react';

type BadgeVariant = 'primary' | 'success' | 'destructive' | 'warning' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  primary: 'bg-primary text-primary-foreground',
  success: 'bg-success-soft text-success-soft-fg',
  destructive: 'bg-destructive-soft text-destructive-soft-fg',
  warning: 'bg-warning-soft text-warning-soft-fg',
  neutral: 'bg-muted text-muted-foreground',
};

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${BADGE_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
