import type { ReactNode } from 'react';

type AlertVariant = 'success' | 'error' | 'info' | 'warning';

interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
  className?: string;
}

const ALERT_CLASSES: Record<AlertVariant, string> = {
  success: 'bg-success-soft text-success-soft-fg',
  error: 'bg-destructive-soft text-destructive-soft-fg',
  info: 'bg-info-soft text-info-soft-fg',
  warning: 'bg-warning-soft text-warning-soft-fg',
};

export function Alert({ variant = 'info', children, className = '' }: AlertProps) {
  return (
    <div
      role="alert"
      className={`px-3.5 py-2.5 rounded-lg text-sm font-medium ${ALERT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
