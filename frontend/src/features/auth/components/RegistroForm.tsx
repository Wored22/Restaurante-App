import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PasswordInput } from '@/components';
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

interface RegistroFormProps {
  onIrAVista: (vista: VistaAuth) => void;
  onAlerta: (alerta: AlertaAuth | null) => void;
}

export function RegistroForm({ onIrAVista, onAlerta }: RegistroFormProps) {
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
        onAlerta({ texto: 'Cuenta creada correctamente. Iniciando sesión...', tipo: 'ok' });
        navigate('/cliente');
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
      onAlerta({ texto: 'Cuenta creada correctamente. Iniciando sesión...', tipo: 'ok' });
      navigate('/admin');
    } catch (error) {
      const mensaje =
        error instanceof ApiError ? error.message : 'No se pudo completar el registro.';
      onAlerta({ texto: mensaje, tipo: 'error' });
    }
  };

  return (
    <div id="vista-registro">
      <button type="button" className="volver-btn" onClick={() => onIrAVista('login')}>
        ‹ Volver al login
      </button>
      <h1 className="titulo-auth">Crear Cuenta</h1>
      <p className="subtitulo-auth">Regístrate como restaurante administrador o como cliente.</p>

      <form onSubmit={handleSubmit}>
        <div className="campo">
          <label htmlFor="regRol">Tipo de cuenta</label>
          <div className="input-box">
            <select
              id="regRol"
              value={rol}
              onChange={(e) => setRol(e.target.value as TipoCuenta)}
            >
              <option value="ADMINISTRADOR">Restaurante / Administrador</option>
              <option value="CLIENTE">Cliente</option>
            </select>
          </div>
        </div>

        <div className="campo">
          <label htmlFor="regNombre">Nombre completo</label>
          <div className="input-box">
            <input
              type="text"
              id="regNombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Wilder Orellana"
              required
            />
          </div>
        </div>

        {rol === 'ADMINISTRADOR' && (
          <div id="bloqueRestaurante">
            <div className="campo">
              <label htmlFor="regRestaurante">Nombre del Restaurante</label>
              <div className="input-box">
                <input
                  type="text"
                  id="regRestaurante"
                  value={nombreRestaurante}
                  onChange={(e) => setNombreRestaurante(e.target.value)}
                  placeholder="Ej. Sabores de Lima"
                  required
                />
              </div>
            </div>
            <div className="campo">
              <label htmlFor="regDireccion">Dirección del Restaurante</label>
              <div className="input-box">
                <input
                  type="text"
                  id="regDireccion"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  placeholder="Ej. Av. Universitaria 1234, Lima"
                  required
                />
              </div>
            </div>
            <div className="campo">
              <label htmlFor="regRuc">RUC del Establecimiento</label>
              <div className="input-box">
                <input
                  type="text"
                  id="regRuc"
                  maxLength={11}
                  value={ruc}
                  onChange={(e) => setRuc(e.target.value)}
                  placeholder="20123456789"
                />
              </div>
            </div>
          </div>
        )}

        <div className="campo">
          <label htmlFor="regEmail">E-mail</label>
          <div className="input-box">
            <input
              type="email"
              id="regEmail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usuario@dominio.com"
              required
            />
          </div>
        </div>

        <div className="campo">
          <label htmlFor="regPass">Contraseña</label>
          <PasswordInput
            id="regPass"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres (letras y números)"
            minLength={8}
            required
          />
        </div>

        <button type="submit" className="btn-gradiente-auth" disabled={cargando}>
          {cargando ? 'Creando cuenta...' : 'Crear cuenta e ingresar'}
        </button>
      </form>
    </div>
  );
}
