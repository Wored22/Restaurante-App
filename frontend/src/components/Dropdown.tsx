import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption {
  id: string;
  label: string;
  icon?: ReactNode;
  variant?: 'default' | 'destructive';
  onClick: () => void;
}

interface DropdownProps {
  label: string;
  avatar?: ReactNode;
  subtitle?: string;
  options: readonly DropdownOption[];
  align?: 'left' | 'right';
}

export function Dropdown({
  label,
  avatar,
  subtitle,
  options,
  align = 'right',
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 bg-surface-alt text-foreground border border-border hover:bg-muted px-3 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {avatar && (
          <span
            className="w-7 h-7 rounded-full bg-info-soft text-info-soft-fg grid place-items-center shrink-0"
            aria-hidden="true"
          >
            {avatar}
          </span>
        )}
        <span className="max-w-[140px] truncate hidden sm:inline" title={label}>
          {label}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground transition-transform shrink-0 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} mt-2 w-60 rounded-xl bg-card text-card-foreground border border-border shadow-lg py-1.5 z-50`}
        >
          <div className="px-3.5 py-2 border-b border-border">
            <p className="text-sm font-semibold text-foreground truncate" title={label}>
              {label}
            </p>
            {subtitle && (
              <p className="text-xs text-muted-foreground truncate" title={subtitle}>
                {subtitle}
              </p>
            )}
          </div>

          <div className="py-1">
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  opt.onClick();
                }}
                className={`w-full px-3.5 py-2 text-left text-sm font-medium inline-flex items-center gap-2.5 transition cursor-pointer focus-visible:outline-none focus-visible:bg-muted ${
                  opt.variant === 'destructive'
                    ? 'text-destructive hover:bg-destructive-soft/50'
                    : 'text-foreground hover:bg-muted'
                }`}
              >
                {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                <span className="truncate">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
