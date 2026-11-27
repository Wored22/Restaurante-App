import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button, Input, PasswordInput } from '@/components';
import { useLoginMutation } from '@/features/auth/hooks/useAuth';
import { loginFormSchema, type AlertaAuth, type VistaAuth } from '@/features/auth/types/auth.types';
import { ApiError } from '@/lib/schemas';

interface LoginViewProps {
  onIrAVista: (vista: VistaAuth) => void;
  onAlerta: (alerta: AlertaAuth | null) => void;
}

export function LoginView({ onIrAVista, onAlerta }: LoginViewProps) {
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
      toast.success(`Bienvenido, ${usuario.nombre}`);
      const esSoloCliente =
        usuario.roles.includes('CLIENTE') &&
        !usuario.roles.includes('RESTAURANTE') &&
        !usuario.roles.includes('ADMIN');
      navigate(esSoloCliente ? '/menu' : '/admin/mi-restaurante');
    } catch (error) {
      const mensaje =
        error instanceof ApiError
          ? error.message
          : 'No se pudo conectar con el servidor. Verifica que el backend esté activo.';
      toast.error(mensaje);
      onAlerta({ texto: mensaje, tipo: 'error' });
    }
  };

  const handleSocial = (proveedor: string) => {
    onAlerta({
      texto: `El acceso con ${proveedor} no está habilitado en el servidor actual. Inicia sesión con tu correo y contraseña.`,
      tipo: 'error',
    });
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-1.5">Inicio de Sesión</h1>
      <p className="text-sm text-muted-foreground mb-6">
        No tienes cuenta aún?{' '}
        <button
          type="button"
          className="text-primary font-semibold underline cursor-pointer bg-transparent border-0 p-0"
          onClick={() => onIrAVista('registro')}
        >
          Crea una aquí
        </button>
      </p>

      <form onSubmit={handleSubmit}>
        <Input
          id="loginEmail"
          type="email"
          label="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="correo@restaurante.com"
          required
        />

        <PasswordInput
          id="loginPass"
          label="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <div className="flex items-center justify-between text-xs text-muted-foreground mb-5 gap-2">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              id="recuerdame"
              checked={recuerdame}
              onChange={(e) => setRecuerdame(e.target.checked)}
              className="accent-primary"
            />
            Recuérdame
          </label>
          <button
            type="button"
            className="text-foreground underline cursor-pointer bg-transparent border-0 p-0"
            onClick={() => onIrAVista('recuperar-1')}
          >
            Olvidaste tu contraseña?
          </button>
        </div>

        <Button
          type="submit"
          variant="gradient"
          size="pill"
          fullWidth
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? 'Iniciando sesión...' : 'Iniciar sesión'}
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
