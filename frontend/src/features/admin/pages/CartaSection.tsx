import { useState } from 'react';
import { Pause, Pencil, Play, Plus, Search, Trash2, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, Badge, Button, Card, DishCard, SectionHeader, StatCard } from '@/components';
import {
  useCategoriasAdmin,
  useEliminarProducto,
  useProductosAdmin,
  useToggleProductoDisponibilidad,
} from '@/features/admin/hooks/useAdmin';
import type { ProductoResponse } from '@/features/admin/types/admin.types';
import { IMAGENES_REFERENCIA } from '@/lib/env';
import { ApiError } from '@/lib/schemas';

interface CartaSectionProps {
  onNuevoProducto: () => void;
  onEditarProducto: (producto: ProductoResponse) => void;
}

export function CartaSection({ onNuevoProducto, onEditarProducto }: CartaSectionProps) {
  const { data: categorias = [] } = useCategoriasAdmin();
  const { data: paginaProductos, isLoading, isError, error, refetch } = useProductosAdmin();
  const toggleMutation = useToggleProductoDisponibilidad();
  const eliminarMutation = useEliminarProducto();

  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<'todos' | number>('todos');

  const productos = paginaProductos?.contenido ?? [];
  const texto = busqueda.trim().toLowerCase();

  const filtrados = productos.filter((p) => {
    const matchCat = categoriaFiltro === 'todos' || p.categoriaId === categoriaFiltro;
    const matchTexto =
      !texto ||
      p.nombre.toLowerCase().includes(texto) ||
      (p.descripcion ?? '').toLowerCase().includes(texto);
    return matchCat && matchTexto;
  });

  const enVentaCount = productos.filter((p) => p.disponible).length;
  const pausadosCount = productos.length - enVentaCount;

  const handleToggle = async (prod: ProductoResponse) => {
    try {
      await toggleMutation.mutateAsync({ id: prod.id, disponible: !prod.disponible });
      toast.success(!prod.disponible ? 'Plato puesto en venta.' : 'Venta pausada.');
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo cambiar el estado.');
    }
  };

  const handleEliminar = async (id: number) => {
    if (!window.confirm('¿Seguro que deseas eliminar este producto?')) return;
    try {
      await eliminarMutation.mutateAsync(id);
      toast.success('Producto eliminado.');
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el producto.');
    }
  };

  return (
    <section>
      <SectionHeader
        title="Gestión de Menú"
        subtitle="Administrar la lista de platos en el restaurante (precios en Soles S/)"
        uppercase={false}
        icon={<Utensils className="w-4 h-4" />}
        action={
          <Button onClick={onNuevoProducto}>
            <Plus className="w-4 h-4" />
            Añadir Nuevo Plato
          </Button>
        }
      />

      <div className="bg-card border border-border rounded-xl px-4 py-3 flex items-center justify-between flex-wrap gap-3">
        <div className="relative w-60 max-w-full">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Buscar plato"
            placeholder="Buscar plato..."
            className="w-full pl-9 pr-3 py-1.5 bg-muted border border-input-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="flex gap-1.5 flex-wrap">
          <button
            type="button"
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition ${
              categoriaFiltro === 'todos'
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-alt text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setCategoriaFiltro('todos')}
          >
            Todos
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition ${
                categoriaFiltro === cat.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-surface-alt text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setCategoriaFiltro(cat.id)}
            >
              {cat.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 my-4">
        <StatCard label="Total de platos" value={productos.length} tone="info" />
        <StatCard label="En venta" value={enVentaCount} tone="success" />
        <StatCard label="Pausados" value={pausadosCount} tone="destructive" />
        <StatCard label="Resultados de búsqueda" value={filtrados.length} tone="warning" />
      </div>

      {isLoading ? (
        <Card className="text-muted-foreground">Cargando platos...</Card>
      ) : isError ? (
        <Card className="space-y-3">
          <Alert variant="error">
            {error instanceof Error ? error.message : 'No se pudieron cargar los productos.'}
          </Alert>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Reintentar
          </Button>
        </Card>
      ) : filtrados.length === 0 ? (
        <Card className="text-muted-foreground">
          {productos.length === 0
            ? 'Aún no tienes platos registrados en tu carta.'
            : 'No se encontraron platos con los filtros actuales.'}
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {filtrados.map((prod, idx) => (
            <DishCard
              key={prod.id}
              title={prod.nombre}
              description={prod.descripcion}
              price={prod.precioActual}
              categoryLabel={prod.categoriaNombre}
              imageUrl={IMAGENES_REFERENCIA[idx % IMAGENES_REFERENCIA.length]}
              statusBadge={
                <Badge variant={prod.disponible ? 'success' : 'destructive'}>
                  {prod.disponible ? 'En venta' : 'Pausado'}
                </Badge>
              }
              footer={
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="warning"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleToggle(prod)}
                  >
                    {prod.disponible ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> Pausar venta
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Activar venta
                      </>
                    )}
                  </Button>
                  <Button
                    variant="icon"
                    title="Editar"
                    aria-label={`Editar ${prod.nombre}`}
                    onClick={() => onEditarProducto(prod)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="icon"
                    title="Eliminar"
                    aria-label={`Eliminar ${prod.nombre}`}
                    onClick={() => handleEliminar(prod.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                </div>
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
