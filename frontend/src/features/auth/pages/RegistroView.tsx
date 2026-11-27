import { useState, type FormEvent } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button, Input, PasswordInput, Select } from '@/components';
import {
  useRegistroClienteMutation,
  useRegistroRestauranteMutation,
} from '@/features/auth/hooks/useAuth';
import {
  registroPropietarioSchema,
  registroRestauranteSchema,
  type AlertaAuth,
  type TipoCuenta,
  type VistaAuth,
} from '@/features/auth/types/auth.types';
import { ApiError } from '@/lib/schemas';

interface RegistroViewProps {
  onIrAVista: (vista: VistaAuth) => void;
  onAlerta: (alerta: AlertaAuth | null) => void;
}

export function RegistroView({ onIrAVista, onAlerta }: RegistroViewProps) {
  const navigate = useNavigate();
  const registroCliente = useRegistroClienteMutation();
  const registroRestaurante = useRegistroRestauranteMutation();

  const [rol, setRol] = useState<TipoCuenta>('ADMINISTRADOR');
  const [nombre, setNombre] = useState('');
  const [nombreRestaurante, setNombreRestaurante] = useState('');
  const [direccion, setDireccion] = useState('');
  const [ruc, setRuc] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const cargando = registroCliente.isPending || registroRestaurante.isPending;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAlerta(null);

    try {
      if (rol === 'CLIENTE') {
        const parsed = registroPropietarioSchema.safeParse({ nombre, email, password });
        if (!parsed.success) {
          onAlerta({ texto: parsed.error.issues[0]?.message ?? 'Datos inválidos.', tipo: 'error' });
          return;
        }
        await registroCliente.mutateAsync(parsed.data);
        toast.success('Cuenta creada correctamente.');
        navigate('/menu');
        return;
      }

      const parsed = registroRestauranteSchema.safeParse({
        propietario: { nombre, email, password },
        restaurante: {
          nombre: nombreRestaurante,
          direccion: direccion || 'Sin dirección especificada',
          telefono: ruc || undefined,
        },
      });
      if (!parsed.success) {
        onAlerta({ texto: parsed.error.issues[0]?.message ?? 'Datos inválidos.', tipo: 'error' });
        return;
      }
      await registroRestaurante.mutateAsync(parsed.data);
      toast.success('Restaurante registrado correctamente.');
      navigate('/admin/mi-restaurante');
    } catch (error) {
      const mensaje =
        error instanceof ApiError ? error.message : 'No se pudo completar el registro.';
      toast.error(mensaje);
      onAlerta({ texto: mensaje, tipo: 'error' });
    }
  };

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
      <h1 className="text-3xl font-bold text-foreground mb-1.5">Crear Cuenta</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Regístrate como restaurante administrador o como cliente.
      </p>

      <form onSubmit={handleSubmit}>
        <Select
          id="regRol"
          label="Tipo de cuenta"
          value={rol}
          onChange={(e) => setRol(e.target.value as TipoCuenta)}
        >
          <option value="ADMINISTRADOR">Restaurante / Administrador</option>
          <option value="CLIENTE">Cliente</option>
        </Select>

        <Input
          id="regNombre"
          type="text"
          label="Nombre completo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej. Wilder Orellana"
          required
        />

        {rol === 'ADMINISTRADOR' && (
          <div>
            <Input
              id="regRestaurante"
              type="text"
              label="Nombre del Restaurante"
              value={nombreRestaurante}
              onChange={(e) => setNombreRestaurante(e.target.value)}
              placeholder="Ej. Sabores de Lima"
              required
            />
            <Input
              id="regDireccion"
              type="text"
              label="Dirección del Restaurante"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Ej. Av. Universitaria 1234, Lima"
              required
            />
            <Input
              id="regRuc"
              type="text"
              label="RUC del Establecimiento"
              maxLength={11}
              value={ruc}
              onChange={(e) => setRuc(e.target.value)}
              placeholder="20123456789"
            />
          </div>
        )}

        <Input
          id="regEmail"
          type="email"
          label="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="usuario@dominio.com"
          required
        />

        <PasswordInput
          id="regPass"
          label="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 8 caracteres (letras y números)"
          minLength={8}
          required
        />

        <Button type="submit" variant="gradient" size="pill" fullWidth disabled={cargando}>
          {cargando ? 'Creando cuenta...' : 'Crear cuenta e ingresar'}
        </Button>
      </form>
    </div>
  );
}
