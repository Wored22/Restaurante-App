import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children' | 'value' | 'defaultValue'> {
  id: string;
  label?: string;
  error?: string;
  placeholder?: string;
  options?: readonly SelectOption[];
  value?: string | number;
  defaultValue?: string | number;
  children?: ReactNode;
}

interface OptionElementProps {
  value?: string | number;
  disabled?: boolean;
  children?: ReactNode;
}

function extraerOpciones(
  options: readonly SelectOption[] | undefined,
  children: ReactNode,
): SelectOption[] {
  if (options && options.length > 0) {
    return [...options];
  }

  const extraidas: SelectOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement<OptionElementProps>(child) || child.type !== 'option') return;
    const rawValue = child.props.value ?? child.props.children;
    const labelText =
      typeof child.props.children === 'string' || typeof child.props.children === 'number'
        ? String(child.props.children)
        : String(rawValue ?? '');
    extraidas.push({
      value: String(rawValue ?? ''),
      label: labelText,
      disabled: Boolean(child.props.disabled),
    });
  });
  return extraidas;
}

export function Select({
  id,
  name,
  label,
  error,
  placeholder = 'Selecciona una opción',
  options,
  value,
  defaultValue,
  disabled = false,
  required,
  className = '',
  onChange,
  children,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(
    defaultValue !== undefined ? String(defaultValue) : '',
  );
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const errorId = error ? `${id}-error` : undefined;

  const listaOpciones = extraerOpciones(options, children);
  const esControlado = value !== undefined;
  const valorActual = esControlado ? String(value) : internalValue;
  const opcionSeleccionada = listaOpciones.find((opt) => opt.value === valorActual);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const abrirMenu = () => {
    if (disabled) return;
    const idxActual = listaOpciones.findIndex((o) => o.value === valorActual && !o.disabled);
    const primerHabilitado = listaOpciones.findIndex((o) => !o.disabled);
    setHighlightedIndex(idxActual >= 0 ? idxActual : primerHabilitado);
    setOpen(true);
  };

  const seleccionarOpcion = (opt: SelectOption) => {
    if (opt.disabled) return;
    if (!esControlado) {
      setInternalValue(opt.value);
    }
    if (onChange) {
      // Objeto compatible con ChangeEvent<HTMLSelectElement> para mantener el contrato en formularios
      const syntheticEvent = {
        target: { value: opt.value, name: name ?? '' },
        currentTarget: { value: opt.value, name: name ?? '' },
      } as ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moverFoco = (delta: 1 | -1) => {
    if (listaOpciones.length === 0) return;
    let next = highlightedIndex;
    for (let i = 0; i < listaOpciones.length; i++) {
      next = (next + delta + listaOpciones.length) % listaOpciones.length;
      if (!listaOpciones[next]?.disabled) {
        setHighlightedIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        abrirMenu();
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      moverFoco(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moverFoco(-1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const activa = listaOpciones[highlightedIndex];
      if (activa && !activa.disabled) {
        seleccionarOpcion(activa);
      }
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative mb-4 last:mb-0">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-muted-foreground mb-1.5">
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </label>
      )}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : abrirMenu())}
        onKeyDown={handleKeyDown}
        className={`w-full px-3.5 py-2.5 bg-muted border rounded-xl text-sm text-left flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
          error
            ? 'border-destructive focus-visible:ring-destructive/30'
            : open
              ? 'border-primary bg-card ring-2 ring-primary/30'
              : 'border-input-border hover:bg-card hover:border-primary/60'
        } ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''} ${className}`.trim()}
      >
        <span className={`truncate ${opcionSeleccionada ? 'text-foreground' : 'text-muted-foreground'}`}>
          {opcionSeleccionada ? opcionSeleccionada.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-primary' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        id={listboxId}
        role="listbox"
        aria-labelledby={id}
        className={`absolute left-0 right-0 z-50 mt-1.5 bg-card border border-border rounded-xl shadow-lg p-1.5 max-h-60 overflow-y-auto overscroll-contain transition-all duration-150 origin-top ${
          open
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
      >
        {listaOpciones.length === 0 ? (
          <div className="px-3 py-2 text-xs text-muted-foreground">Sin opciones disponibles</div>
        ) : (
          listaOpciones.map((opt, idx) => {
            const seleccionada = opt.value === valorActual;
            const resaltada = idx === highlightedIndex;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={seleccionada}
                disabled={opt.disabled}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => seleccionarOpcion(opt)}
                className={`w-full px-3 py-2 rounded-lg text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  opt.disabled
                    ? 'opacity-40 cursor-not-allowed'
                    : seleccionada
                      ? 'bg-primary/10 text-primary font-semibold'
                      : resaltada
                        ? 'bg-muted text-foreground'
                        : 'text-foreground hover:bg-muted'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {seleccionada && <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />}
              </button>
            );
          })
        )}
      </div>

      {error && (
        <p id={errorId} className="mt-1 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
