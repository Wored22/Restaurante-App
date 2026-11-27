import { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label?: string;
}

export function PasswordInput({ id, label, className = '', ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="mb-4 last:mb-0">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-muted-foreground mb-1.5">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className={`w-full pl-3.5 pr-10 py-2.5 bg-muted border border-input-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:bg-card focus-visible:ring-2 focus-visible:ring-primary/40 transition ${className}`.trim()}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          className="absolute right-2.5 p-1 text-muted-foreground hover:text-foreground rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
