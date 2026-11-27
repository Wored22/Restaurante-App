import { useState, type FormEvent } from 'react';
import {
  useCategoriasAdmin,
  useEliminarCategoria,
  useGuardarCategoria,
  useToggleCategoria,
} from '@/features/admin/hooks/useAdmin';
import type { CategoriaResponse } from '@/features/admin/types/admin.types';
import { ApiError } from '@/lib/schemas';

interface SeccionCategoriasProps {
  onToast: (mensaje: string) => void;
}

export function SeccionCategorias({ onToast }: SeccionCategoriasProps) {
  const { data: categorias = [], isLoading } = useCategoriasAdmin();
  const guardarMutation = useGuardarCategoria();
  const toggleMutation = useToggleCategoria();
  const eliminarMutation = useEliminarCategoria();

  const [editId, setEditId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const resetForm = () => {
    setEditId(null);
    setNombre('');
    setDescripcion('');
  };

  const handleEditar = (cat: CategoriaResponse) => {
    setEditId(cat.id);
    setNombre(cat.nombre);
    setDescripcion(cat.descripcion ?? '');
  };

  const handleToggle = async (cat: CategoriaResponse) => {
    try {
      await toggleMutation.mutateAsync({ id: cat.id, activo: !cat.activo });
      onToast(!cat.activo ? 'Categoría activada.' : 'Categoría ocultada.');
    } catch (error) {
      onToast(error instanceof ApiError ? error.message : 'No se pudo cambiar el estado.');
    }
  };

  const handleEliminar = async (id: number) => {
    if (!window.confirm('¿Eliminar esta categoría?')) return;
    try {
      await eliminarMutation.mutateAsync(id);
      if (editId === id) resetForm();
      onToast('Categoría eliminada.');
    } catch (error) {
      onToast(error instanceof ApiError ? error.message : 'No se pudo eliminar la categoría.');
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await guardarMutation.mutateAsync({
        id: editId ?? undefined,
        payload: {
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || undefined,
        },
      });
      onToast(editId ? 'Categoría actualizada.' : 'Categoría creada.');
      resetForm();
    } catch (error) {
      onToast(error instanceof ApiError ? error.message : 'No se pudo guardar la categoría.');
    }
  };

  return (
    <section>
      <div className="section-header-bar">
        <h1 className="section-title-upper">GESTIÓN DE CATEGORÍAS</h1>
      </div>

      <div className="grid-2-cols">
        <div className="cat-lista">
          {isLoading ? (
            <div className="card-panel admin-empty-text">Cargando categorías...</div>
          ) : (
            categorias.map((cat) => (
              <div key={cat.id} className="cat-fila">
                <div className="cat-izq">
                  <span className="cat-izq__handle" aria-hidden="true">
                    ⇅
                  </span>
                  <div>
                    <strong
                      className={`cat-izq__nombre ${!cat.activo ? 'cat-izq__nombre--inactiva' : ''}`}
                    >
                      {cat.nombre}
                    </strong>
                    <p className="cat-izq__desc">{cat.descripcion ?? ''}</p>
                  </div>
                </div>

                <div className="cat-acciones">
                  <button
                    type="button"
                    className="btn-icon-accion btn-icon-accion--edit"
                    title="Editar"
                    aria-label={`Editar ${cat.nombre}`}
                    onClick={() => handleEditar(cat)}
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    className="btn-icon-accion btn-icon-accion--delete"
                    title="Eliminar"
                    aria-label={`Eliminar ${cat.nombre}`}
                    onClick={() => handleEliminar(cat.id)}
                  >
                    🗑️
                  </button>
                  <button
                    type="button"
                    className="btn-icon-accion btn-icon-accion--toggle"
                    title="Activar/Pausar"
                    aria-label={`Activar o pausar ${cat.nombre}`}
                    onClick={() => handleToggle(cat)}
                  >
                    ⊘
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="card-panel">
          <div className="form-group">
            <label htmlFor="catNombreInput">Nueva Categoría</label>
            <input
              type="text"
              id="catNombreInput"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ingresar Nombre De Categoría"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="catDescInput">Descripción</label>
            <textarea
              id="catDescInput"
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Escribir Algún Comentario"
            />
          </div>
          <div className="cat-form-acciones">
            <button type="submit" className="btn-naranja" disabled={guardarMutation.isPending}>
              {guardarMutation.isPending ? 'Guardando...' : 'Aplicar Y Guardar'}
            </button>
            {editId !== null && (
              <button type="button" className="btn-suave" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
