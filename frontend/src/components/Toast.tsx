import './Toast.css';

interface ToastProps {
  mensaje: string | null;
}

export function Toast({ mensaje }: ToastProps) {
  if (!mensaje) return null;

  return (
    <div className="toast-aviso" role="status" aria-live="polite">
      {mensaje}
    </div>
  );
}
