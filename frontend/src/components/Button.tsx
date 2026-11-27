import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'gradient' | 'secondary' | 'ghost' | 'warning' | 'danger' | 'icon';
type ButtonSize = 'sm' | 'md' | 'pill';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm',
  gradient:
    '[background:var(--gradient-brand)] text-primary-foreground hover:opacity-95 shadow-md',
  secondary:
    'bg-surface-alt text-foreground border border-border hover:bg-muted',
  ghost:
    'bg-transparent text-foreground hover:bg-muted',
  warning:
    'bg-warning-soft text-warning-soft-fg border border-warning/30 hover:opacity-90',
  danger:
    'bg-destructive-soft text-destructive-soft-fg border border-destructive/30 hover:opacity-90',
  icon:
    'bg-card text-foreground border border-border hover:bg-muted',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-md',
  md: 'px-4 py-2 text-sm rounded-lg',
  pill: 'px-5 py-2.5 text-sm rounded-full',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const iconSize = variant === 'icon' ? 'w-8 h-8 p-0 grid place-items-center rounded-md' : SIZE_CLASSES[size];

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${VARIANT_CLASSES[variant]} ${iconSize} ${fullWidth ? 'w-full' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
