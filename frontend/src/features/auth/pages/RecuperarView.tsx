import { useRef, useState, type FormEvent } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button, Input, PasswordInput } from '@/components';
import { useCountdown } from '@/features/auth/hooks/useAuth';
import type { AlertaAuth, VistaAuth } from '@/features/auth/types/auth.types';

interface RecuperarViewProps {
  vista: 'recuperar-1' | 'recuperar-2' | 'recuperar-3';
  onIrAVista: (vista: VistaAuth) => void;
  onAlerta: (alerta: AlertaAuth | null) => void;
  onCompletado: (mensaje: string) => void;
}

const OTP_INDICES = [0, 1, 2, 3, 4, 5] as const;

export function RecuperarView({
  vista,
  onIrAVista,
  onAlerta,
  onCompletado,
}: RecuperarViewProps) {
  const [correo, setCorreo] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [nuevaPass, setNuevaPass] = useState('');
  const [confirmarPass, setConfirmarPass] = useState('');
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const timer = useCountdown(30);

  const handleEnviarCorreo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAlerta(null);
    timer.iniciar(30);
    onIrAVista('recuperar-2');
  };

  const handleOtpChange = (idx: number, valor: string) => {
    const limpio = valor.replace(/[^0-9]/g, '').slice(-1);
    setOtp((prev) => prev.map((d, i) => (i === idx ? limpio : d)));
    if (limpio && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, key: string) => {
    if (key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerificarOtp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (otp.join('').length < 6) {
      onAlerta({ texto: 'Ingresa los 6 dígitos del código.', tipo: 'error' });
      return;
    }
    onAlerta(null);
    onIrAVista('recuperar-3');
  };

  const handleCambiarPass = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (nuevaPass !== confirmarPass) {
      onAlerta({ texto: 'Las contraseñas no coinciden.', tipo: 'error' });
      return;
    }
    onCompletado('Contraseña actualizada correctamente. Ya puedes iniciar sesión.');
  };

  const handleSocial = (proveedor: string) => {
    onAlerta({
      texto: `El acceso con ${proveedor} no está habilitado en el servidor actual.`,
      tipo: 'error',
    });
  };

  if (vista === 'recuperar-1') {
    return (
      <div>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-xs font-semibold text-foreground mb-3 cursor-pointer hover:text-primary"
          onClick={() => onIrAVista('login')}
        >
          <ChevronLeft className="w-4 h-4" />
          Volver al login
        </button>
        <h1 className="text-3xl font-bold text-foreground mb-1.5">Recuperar contraseña</h1>
        <p className="text-sm text-muted-foreground mb-6">Ingresa tu correo electrónico.</p>

        <form onSubmit={handleEnviarCorreo}>
          <Input
            id="recEmail"
            type="email"
            label="E-mail"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="tu@correo.com"
            required
          />
          <Button type="submit" variant="gradient" size="pill" fullWidth>
            Enviar
          </Button>
        </form>

        <div className="h-px bg-border my-6" />
        <div className="flex flex-col gap-3">
          <Button variant="secondary" size="pill" fullWidth onClick={() => handleSocial('Google')}>
            <strong className="text-destructive">G</strong> Continuar con Google
          </Button>
          <Button variant="secondary" size="pill" fullWidth onClick={() => handleSocial('Facebook')}>
            <strong className="text-info">f</strong> Continuar con Facebook
          </Button>
        </div>
      </div>
    );
  }

  if (vista === 'recuperar-2') {
    return (
      <div>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-xs font-semibold text-foreground mb-3 cursor-pointer hover:text-primary"
          onClick={() => onIrAVista('login')}
        >
          <ChevronLeft className="w-4 h-4" />
          Volver al login
        </button>
        <h1 className="text-3xl font-bold text-foreground mb-1.5">
          Ingresa el código de verificación
        </h1>
        <p className="text-sm text-muted-foreground mb-4">Recibiste un código de 6 dígitos.</p>

        <form onSubmit={handleVerificarOtp}>
          <div className="flex gap-2.5 my-5">
            {OTP_INDICES.map((idx) => (
              <input
                key={idx}
                ref={(el) => {
                  otpRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                aria-label={`Dígito ${idx + 1} del código`}
                value={otp[idx]}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(idx, e.key)}
                required
                className="w-11 h-12 text-center text-lg font-bold bg-muted border border-input-border rounded-lg text-foreground focus:outline-none focus:border-primary focus:bg-card"
              />
            ))}
          </div>
          <Button type="submit" variant="gradient" size="pill" fullWidth>
            Continuar
          </Button>
          <Button
            variant="secondary"
            fullWidth
            className="mt-3"
            onClick={() => {
              onAlerta({ texto: `Se envió un nuevo código a ${correo}.`, tipo: 'ok' });
              timer.iniciar(30);
            }}
          >
            Reenviar código en <span>{timer.texto}</span>
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-1.5">Ingrese nueva contraseña</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Su anterior contraseña será reemplazada. Por favor, defina una nueva contraseña para su
        cuenta.
      </p>

      <form onSubmit={handleCambiarPass}>
        <PasswordInput
          id="nuevaPass"
          label="Nueva contraseña"
          value={nuevaPass}
          onChange={(e) => setNuevaPass(e.target.value)}
          minLength={6}
          required
        />
        <PasswordInput
          id="confirmarPass"
          label="Confirmar contraseña"
          value={confirmarPass}
          onChange={(e) => setConfirmarPass(e.target.value)}
          minLength={6}
          required
        />
        <Button type="submit" variant="gradient" size="pill" fullWidth>
          Confirmar
        </Button>
      </form>
    </div>
  );
}
