import type { ReactNode } from 'react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  uppercase?: boolean;
}

export function SectionHeader({
  title,
  subtitle,
  icon,
  action,
  uppercase = true,
}: SectionHeaderProps) {
  return (
    <div className="bg-card border border-border rounded-xl px-5 py-4 mb-5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {icon && (
          <span
            className="w-9 h-9 rounded-lg bg-primary text-primary-foreground grid place-items-center shrink-0"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h1
            className={`font-bold text-foreground truncate ${uppercase ? 'text-base uppercase tracking-wide' : 'text-lg'}`}
            title={title}
          >
            {title}
          </h1>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
