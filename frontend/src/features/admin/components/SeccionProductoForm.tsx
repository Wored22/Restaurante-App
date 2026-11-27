import { useState, type FormEvent } from 'react';
import { DropzoneImagen, type ImagenItem } from '@/components';
import { PlatoCardAdmin } from '@/features/admin/components/PlatoCardAdmin';
import { useCategoriasAdmin, useGuardarProducto } from '@/features/admin/hooks/useAdmin';
import type { ProductoResponse } from '@/features/admin/types/admin.types';
import { IMAGENES_REFERENCIA } from '@/lib/env';
import { ApiError } from '@/lib/schemas';

interface SeccionProductoFormProps {
  productoEditar: ProductoResponse | null;
  onVolverACarta: () => void;
  onToast: (mensaje: string) => void;
}

export function SeccionProductoForm({
  productoEditar,
  onVolverACarta,
  onToast,
}: SeccionProductoFormProps) {
  const { data: categorias = [] } = useCategoriasAdmin();
  const guardarMutation = useGuardarProducto();

  const [nombre, setNombre] = useState(productoEditar?.nombre ?? '');
  const [precio, setPrecio] = useState(
    productoEditar ? String(productoEditar.precioActual) : '',
  );
  const [descripcion, setDescripcion] = useState(productoEditar?.descripcion ?? '');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<number | null>(
    productoEditar?.categoriaId ?? null,
  );
  const [imagenes, setImagenes] = useState<ImagenItem[]>([
    { nombre: 'Image 03. Png', url: IMAGENES_REFERENCIA[0], progreso: 100 },
  ]);

  const categoriaId = categoriaSeleccionada ?? categorias[0]?.id ?? 0;
  const categoriaSeleccionadaNombre =
    categorias.find((c) => c.id === categoriaId)?.nombre ?? 'Entrantes';
  const precioPreview = Number(precio || 28.5);
  const imgPreview = imagenes[0]?.url ?? IMAGENES_REFERENCIA[0];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!categoriaId) {
      onToast('Crea o selecciona una categoría primero.');
      return;
    }

    try {
      await guardarMutation.mutateAsync({
        id: productoEditar?.id,
        payload: {
          categoriaId,
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || undefined,
          precioActual: Number(precio),
        },
      });
      onToast(productoEditar ? 'Producto actualizado.' : 'Producto añadido a la carta.');
      onVolverACarta();
    } catch (error) {
      onToast(error instanceof ApiError ? error.message : 'No se pudo guardar el producto.');
    }
  };

  return (
    <section>
      <div className="section-header-bar">
        <h1 className="section-title-upper">
          {productoEditar
            ? `EDITAR PRODUCTO: ${productoEditar.nombre.toUpperCase()}`
            : 'AÑADIR PRODUCTOS'}
        </h1>
        <button type="button" className="btn-suave" onClick={onVolverACarta}>
          ← Volver a Carta
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid-form-preview">
        <div className="card-panel">
          <div className="form-group">
            <label htmlFor="prodNombre">Nombre Del Producto</label>
            <input
              type="text"
              id="prodNombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ingresar Nombre De Producto"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="prodPrecio">Precio (Soles)</label>
            <input
              type="number"
              id="prodPrecio"
              step="0.10"
              min="0"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="S/. 0.00"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="prodDesc">Descripción</label>
            <textarea
              id="prodDesc"
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Escribir Algún Comentario"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prodCategoria">Categoría</label>
            <select
              id="prodCategoria"
              value={categoriaId}
              onChange={(e) => setCategoriaSeleccionada(Number(e.target.value))}
              required
            >
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre}
                </option>
              ))}
            </select>
          </div>

          <DropzoneImagen
            inputId="prodUrlImg"
            label="Subir Imagen Del Producto"
            imagenes={imagenes}
            imagenesReferencia={IMAGENES_REFERENCIA}
            onAgregar={(item) => setImagenes((prev) => [...prev, item])}
            onEliminar={(idx) => setImagenes((prev) => prev.filter((_, i) => i !== idx))}
            onLimiteAlcanzado={() => onToast('Máximo 10 imágenes.')}
          />
        </div>

        <div className="card-panel card-panel--preview">
          <p className="preview-heading">Visualización De Tarjeta</p>

          <PlatoCardAdmin
            nombre={nombre.trim() || 'Ensalada Mixta'}
            descripcion={descripcion.trim() || 'Ensalada de verduras frescas con aderezo especial'}
            precio={Number.isFinite(precioPreview) ? precioPreview : 28.5}
            categoriaNombre={categoriaSeleccionadaNombre}
            disponible={productoEditar?.disponible ?? true}
            imagenUrl={imgPreview}
            esPreview
          />

          <button type="submit" className="btn-naranja" disabled={guardarMutation.isPending}>
            {guardarMutation.isPending ? 'Guardando...' : 'Aplicar Y Guardar'}
          </button>
        </div>
      </form>
    </section>
  );
}
