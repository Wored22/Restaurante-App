import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PasswordInput } from '@/components';
import { useLoginMutation } from '@/features/auth/hooks/useAuth';
import { loginFormSchema, type AlertaAuth, type VistaAuth } from '@/features/auth/types/auth.types';
import { ApiError } from '@/lib/schemas';

interface LoginFormProps {
  onIrAVista: (vista: VistaAuth) => void;
  onAlerta: (alerta: AlertaAuth | null) => void;
}

export function LoginForm({ onIrAVista, onAlerta }: LoginFormProps) {
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [recuerdame, setRecuerdame] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAlerta(null);

    const validacion = loginFormSchema.safeParse({ email, password });
    if (!validacion.success) {
      onAlerta({ texto: validacion.error.issues[0]?.message ?? 'Datos inválidos.', tipo: 'error' });
      return;
    }

    try {
      const usuario = await loginMutation.mutateAsync(validacion.data);
      const esSoloCliente =
        usuario.roles.includes('CLIENTE') &&
        !usuario.roles.includes('RESTAURANTE') &&
        !usuario.roles.includes('ADMIN');
      navigate(esSoloCliente ? '/cliente' : '/admin');
    } catch (error) {
      const mensaje =
        error instanceof ApiError
          ? error.message
          : 'No se pudo conectar con el servidor. Verifica que el backend esté activo.';
      onAlerta({ texto: mensaje, tipo: 'error' });
    }
  };

  const handleSocialDemo = (proveedor: string) => {
    onAlerta({
      texto: `El acceso con ${proveedor} no está habilitado en el servidor actual. Inicia sesión con tu correo y contraseña.`,
      tipo: 'error',
    });
  };

  return (
    <div id="vista-login">
      <h1 className="titulo-auth">Inicio de Sesión</h1>
      <p className="subtitulo-auth">
        No tienes cuenta aún?{' '}
        <button type="button" className="link-naranja" onClick={() => onIrAVista('registro')}>
          Crea una aquí
        </button>
      </p>

      <form onSubmit={handleSubmit}>
        <div className="campo">
          <label htmlFor="loginEmail">E-mail</label>
          <div className="input-box">
            <input
              type="email"
              id="loginEmail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@restaurante.com"
              required
            />
          </div>
        </div>

        <div className="campo">
          <label htmlFor="loginPass">Contraseña</label>
          <PasswordInput
            id="loginPass"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        <div className="fila-opciones">
          <label className="check-inline">
            <input
              type="checkbox"
              id="recuerdame"
              checked={recuerdame}
              onChange={(e) => setRecuerdame(e.target.checked)}
            />
            Recuérdame
          </label>
          <button
            type="button"
            className="link-recuperar"
            onClick={() => onIrAVista('recuperar-1')}
          >
            Olvidaste tu contraseña?
          </button>
        </div>

        <button type="submit" className="btn-gradiente-auth" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? 'Iniciando sesión...' : 'Iniciar sesión'}
        </button>
      </form>

      <div className="divisor" />

      <button type="button" className="btn-social" onClick={() => handleSocialDemo('Google')}>
        <strong className="btn-social__google">G</strong> Continuar con Google
      </button>
      <button type="button" className="btn-social" onClick={() => handleSocialDemo('Facebook')}>
        <strong className="btn-social__facebook">f</strong> Continuar con Facebook
      </button>
    </div>
  );
}
