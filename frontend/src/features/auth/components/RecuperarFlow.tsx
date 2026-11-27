import { useRef, useState, type FormEvent } from 'react';
import { PasswordInput } from '@/components';
import { useCountdown } from '@/features/auth/hooks/useAuth';
import type { AlertaAuth, VistaAuth } from '@/features/auth/types/auth.types';

interface RecuperarFlowProps {
  vista: 'recuperar-1' | 'recuperar-2' | 'recuperar-3';
  onIrAVista: (vista: VistaAuth) => void;
  onAlerta: (alerta: AlertaAuth | null) => void;
  onCompletado: (mensaje: string) => void;
}

const OTP_INDICES = [0, 1, 2, 3, 4, 5] as const;

export function RecuperarFlow({
  vista,
  onIrAVista,
  onAlerta,
  onCompletado,
}: RecuperarFlowProps) {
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
    onCompletado(
      'Contraseña actualizada correctamente. Ya puedes iniciar sesión.',
    );
  };

  const handleSocial = (proveedor: string) => {
    onAlerta({
      texto: `El acceso con ${proveedor} no está habilitado en el servidor actual.`,
      tipo: 'error',
    });
  };

  if (vista === 'recuperar-1') {
    return (
      <div id="paso-rec-1">
        <button type="button" className="volver-btn" onClick={() => onIrAVista('login')}>
          ‹ Volver al login
        </button>
        <h1 className="titulo-auth">Recuperar contraseña</h1>
        <p className="subtitulo-auth">Ingresa tu correo electrónico.</p>

        <form onSubmit={handleEnviarCorreo}>
          <div className="campo">
            <label htmlFor="recEmail">E-mail</label>
            <div className="input-box">
              <input
                type="email"
                id="recEmail"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="tu@correo.com"
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-gradiente-auth">
            Enviar
          </button>
        </form>

        <div className="divisor" />
        <button type="button" className="btn-social" onClick={() => handleSocial('Google')}>
          <strong className="btn-social__google">G</strong> Continuar con Google
        </button>
        <button type="button" className="btn-social" onClick={() => handleSocial('Facebook')}>
          <strong className="btn-social__facebook">f</strong> Continuar con Facebook
        </button>
      </div>
    );
  }

  if (vista === 'recuperar-2') {
    return (
      <div id="paso-rec-2">
        <button type="button" className="volver-btn" onClick={() => onIrAVista('login')}>
          ‹ Volver al login
        </button>
        <h1 className="titulo-auth">Ingresa el código de verificación</h1>
        <p className="subtitulo-auth">Recibiste un código de 6 dígitos.</p>

        <form onSubmit={handleVerificarOtp}>
          <div className="otp-grid">
            {OTP_INDICES.map((idx) => (
              <input
                key={idx}
                ref={(el) => {
                  otpRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                className="otp-input"
                aria-label={`Dígito ${idx + 1} del código`}
                value={otp[idx]}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(idx, e.key)}
                required
              />
            ))}
          </div>
          <button type="submit" className="btn-gradiente-auth">
            Continuar
          </button>
          <button
            type="button"
            className="btn-reenviar"
            onClick={() => {
              onAlerta({ texto: `Se envió un nuevo código a ${correo}.`, tipo: 'ok' });
              timer.iniciar(30);
            }}
          >
            Reenviar código en <span>{timer.texto}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div id="paso-rec-3">
      <h1 className="titulo-auth">Ingrese nueva contraseña</h1>
      <p className="subtitulo-auth">
        Su anterior contraseña será reemplazada. Por favor, defina una nueva contraseña para su
        cuenta.
      </p>

      <form onSubmit={handleCambiarPass}>
        <div className="campo">
          <label htmlFor="nuevaPass">Nueva contraseña</label>
          <PasswordInput
            id="nuevaPass"
            value={nuevaPass}
            onChange={(e) => setNuevaPass(e.target.value)}
            minLength={6}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="confirmarPass">Confirmar contraseña</label>
          <PasswordInput
            id="confirmarPass"
            value={confirmarPass}
            onChange={(e) => setConfirmarPass(e.target.value)}
            minLength={6}
            required
          />
        </div>

        <button type="submit" className="btn-gradiente-auth">
          Confirmar
        </button>
      </form>
    </div>
  );
}
