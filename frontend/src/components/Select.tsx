import type { ReactNode, SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label?: string;
  error?: string;
  children: ReactNode;
}

export function Select({ id, label, error, className = '', children, ...props }: SelectProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="mb-4 last:mb-0">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-muted-foreground mb-1.5">
          {label}
        </label>
      )}
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={`w-full px-3.5 py-2.5 bg-muted border border-input-border rounded-lg text-sm text-foreground focus:outline-none focus:border-primary focus:bg-card focus-visible:ring-2 focus-visible:ring-primary/40 transition ${className}`.trim()}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="mt-1 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
