import { useState, type FormEvent } from 'react';
import { ArrowUpDown, Ban, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, Button, Card, Input, SectionHeader, Textarea } from '@/components';
import {
  useCategoriasAdmin,
  useEliminarCategoria,
  useGuardarCategoria,
  useToggleCategoria,
} from '@/features/admin/hooks/useAdmin';
import type { CategoriaResponse } from '@/features/admin/types/admin.types';
import { ApiError } from '@/lib/schemas';

export function CategoriasSection() {
  const { data: categorias = [], isLoading, isError, error, refetch } = useCategoriasAdmin();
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
      toast.success(!cat.activo ? 'Categoría activada.' : 'Categoría ocultada.');
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo cambiar el estado.');
    }
  };

  const handleEliminar = async (id: number) => {
    if (!window.confirm('¿Eliminar esta categoría?')) return;
    try {
      await eliminarMutation.mutateAsync(id);
      if (editId === id) resetForm();
      toast.success('Categoría eliminada.');
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar la categoría.');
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
      toast.success(editId ? 'Categoría actualizada.' : 'Categoría creada.');
      resetForm();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo guardar la categoría.');
    }
  };

  return (
    <section>
      <SectionHeader title="GESTIÓN DE CATEGORÍAS" />

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
        <div className="flex flex-col gap-3 min-w-0">
          {isLoading ? (
            <Card className="text-muted-foreground">Cargando categorías...</Card>
          ) : isError ? (
            <Card className="space-y-3">
              <Alert variant="error">
                {error instanceof Error ? error.message : 'No se pudieron cargar las categorías.'}
              </Alert>
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                Reintentar
              </Button>
            </Card>
          ) : categorias.length === 0 ? (
            <Card className="text-muted-foreground">
              No hay categorías registradas aún. Crea tu primera categoría usando el formulario.
            </Card>
          ) : (
            categorias.map((cat) => (
              <Card key={cat.id} className="p-4 flex justify-between items-center gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <ArrowUpDown className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <strong
                      className={`text-sm block truncate ${!cat.activo ? 'text-muted-foreground line-through' : 'text-foreground'}`}
                      title={cat.nombre}
                    >
                      {cat.nombre}
                    </strong>
                    {cat.descripcion && (
                      <p className="text-xs text-muted-foreground truncate">{cat.descripcion}</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-1.5 shrink-0">
                  <Button
                    variant="icon"
                    className="bg-info-soft text-info-soft-fg border-info/20"
                    title="Editar"
                    aria-label={`Editar ${cat.nombre}`}
                    onClick={() => handleEditar(cat)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="icon"
                    className="bg-destructive-soft text-destructive-soft-fg border-destructive/20"
                    title="Eliminar"
                    aria-label={`Eliminar ${cat.nombre}`}
                    onClick={() => handleEliminar(cat.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="icon"
                    className="bg-warning-soft text-warning-soft-fg border-warning/20"
                    title="Activar/Pausar"
                    aria-label={`Activar o pausar ${cat.nombre}`}
                    onClick={() => handleToggle(cat)}
                  >
                    <Ban className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <Card>
            <Input
              id="catNombreInput"
              type="text"
              label="Nueva Categoría"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ingresar Nombre De Categoría"
              required
            />
            <Textarea
              id="catDescInput"
              label="Descripción"
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Escribir Algún Comentario"
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={guardarMutation.isPending}>
                {guardarMutation.isPending ? 'Guardando...' : 'Aplicar Y Guardar'}
              </Button>
              {editId !== null && (
                <Button variant="secondary" onClick={resetForm}>
                  Cancelar
                </Button>
              )}
            </div>
          </Card>
        </form>
      </div>
    </section>
  );
}
