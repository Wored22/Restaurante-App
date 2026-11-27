import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label?: string;
  error?: string;
}

export function Input({ id, label, error, className = '', ...props }: InputProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="mb-4 last:mb-0">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-muted-foreground mb-1.5">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={`w-full px-3.5 py-2.5 bg-muted border border-input-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:bg-card focus-visible:ring-2 focus-visible:ring-primary/40 transition ${className}`.trim()}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
