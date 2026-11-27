import { useState, type FormEvent } from 'react';
import { DropzoneImagen, type ImagenItem } from '@/components';
import { useActualizarMiRestaurante, useMiRestaurante } from '@/features/admin/hooks/useAdmin';
import { IMAGEN_RESTAURANTE_REFERENCIA } from '@/lib/env';
import { ApiError } from '@/lib/schemas';

interface SeccionCuentaProps {
  onToast: (mensaje: string) => void;
}

export function SeccionCuenta({ onToast }: SeccionCuentaProps) {
  const { data: restaurante, isLoading } = useMiRestaurante();
  const actualizarMutation = useActualizarMiRestaurante();

  const [rol, setRol] = useState('Administrador');
  const [nombreDraft, setNombreDraft] = useState<string | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [direccionDraft, setDireccionDraft] = useState<string | null>(null);
  const [telefonoDraft, setTelefonoDraft] = useState<string | null>(null);
  const [ciudad, setCiudad] = useState('');
  const [imagenes, setImagenes] = useState<ImagenItem[]>([
    { nombre: 'Image 01. Png', url: IMAGEN_RESTAURANTE_REFERENCIA[0], progreso: 100 },
    { nombre: 'Image 02. Png', url: IMAGEN_RESTAURANTE_REFERENCIA[1], progreso: 50 },
  ]);

  const nombre = nombreDraft ?? restaurante?.nombre ?? '';
  const direccion = direccionDraft ?? restaurante?.direccion ?? '';
  const telefono = telefonoDraft ?? restaurante?.telefono ?? '';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await actualizarMutation.mutateAsync({
        nombre: nombre.trim(),
        direccion: direccion.trim() || 'Sin dirección',
        telefono: telefono.trim() || undefined,
      });
      setNombreDraft(null);
      setDireccionDraft(null);
      setTelefonoDraft(null);
      onToast('Datos de cuenta guardados.');
    } catch (error) {
      onToast(error instanceof ApiError ? error.message : 'No se pudo actualizar el restaurante.');
    }
  };

  if (isLoading) {
    return (
      <section>
        <div className="section-header-bar">
          <h1 className="section-title-upper">MI CUENTA</h1>
        </div>
        <div className="card-panel admin-empty-text">Cargando información del restaurante...</div>
      </section>
    );
  }

  return (
    <section>
      <div className="section-header-bar">
        <h1 className="section-title-upper">MI CUENTA</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid-2-cols">
        <div className="card-panel">
          <div className="form-group">
            <label htmlFor="ctaRol">Rol</label>
            <select id="ctaRol" value={rol} onChange={(e) => setRol(e.target.value)}>
              <option value="Administrador">Administrador</option>
              <option value="Encargado">Encargado</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="ctaNombre">Nombre Del Restaurante</label>
            <input
              type="text"
              id="ctaNombre"
              value={nombre}
              onChange={(e) => setNombreDraft(e.target.value)}
              placeholder="Ingresar Nombre Comercial"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="ctaDesc">Descripción</label>
            <textarea
              id="ctaDesc"
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Escribir Algún Comentario Sobre El Restaurante"
            />
          </div>

          <DropzoneImagen
            inputId="ctaUrlImg"
            label="Subir Imagen Del Restaurante"
            imagenes={imagenes}
            imagenesReferencia={IMAGEN_RESTAURANTE_REFERENCIA}
            onAgregar={(item) => setImagenes((prev) => [...prev, item])}
            onEliminar={(idx) => setImagenes((prev) => prev.filter((_, i) => i !== idx))}
            onLimiteAlcanzado={() => onToast('Máximo 10 imágenes permitidas.')}
          />
        </div>

        <div className="card-panel">
          <div className="form-group">
            <label htmlFor="ctaDireccion">Dirección</label>
            <input
              type="text"
              id="ctaDireccion"
              value={direccion}
              onChange={(e) => setDireccionDraft(e.target.value)}
              placeholder="Escribe Dirección Exacta"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="ctaTelefono">Teléfono De Pedidos</label>
            <input
              type="text"
              id="ctaTelefono"
              value={telefono}
              onChange={(e) => setTelefonoDraft(e.target.value)}
              placeholder="Añade Un Número"
            />
          </div>

          <div className="form-group">
            <label htmlFor="ctaCiudad">Ciudad</label>
            <input
              type="text"
              id="ctaCiudad"
              value={ciudad}
              onChange={(e) => setCiudad(e.target.value)}
              placeholder="Añade La Ciudad"
            />
          </div>

          <button
            type="submit"
            className="btn-naranja btn-naranja--top"
            disabled={actualizarMutation.isPending}
          >
            {actualizarMutation.isPending ? 'Guardando...' : 'Aplicar Y Guardar'}
          </button>
        </div>
      </form>
    </section>
  );
}
