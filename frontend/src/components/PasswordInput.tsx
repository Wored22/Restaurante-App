import { useState, type InputHTMLAttributes } from 'react';
import './PasswordInput.css';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
}

export function PasswordInput({ id, className = '', ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-box">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className={`password-box__input ${className}`.trim()}
        {...props}
      />
      <button
        type="button"
        className="password-box__toggle"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-pressed={visible}
      >
        👁
      </button>
    </div>
  );
}
