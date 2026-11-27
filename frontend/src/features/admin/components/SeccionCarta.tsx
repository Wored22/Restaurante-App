import { useState } from 'react';
import { PlatoCardAdmin } from '@/features/admin/components/PlatoCardAdmin';
import {
  useCategoriasAdmin,
  useEliminarProducto,
  useProductosAdmin,
  useToggleProductoDisponibilidad,
} from '@/features/admin/hooks/useAdmin';
import type { ProductoResponse } from '@/features/admin/types/admin.types';
import { IMAGENES_REFERENCIA } from '@/lib/env';
import { ApiError } from '@/lib/schemas';

interface SeccionCartaProps {
  onNuevoProducto: () => void;
  onEditarProducto: (producto: ProductoResponse) => void;
  onToast: (mensaje: string) => void;
}

export function SeccionCarta({
  onNuevoProducto,
  onEditarProducto,
  onToast,
}: SeccionCartaProps) {
  const { data: categorias = [] } = useCategoriasAdmin();
  const { data: paginaProductos, isLoading } = useProductosAdmin();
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
      onToast(!prod.disponible ? 'Plato puesto en venta.' : 'Venta pausada.');
    } catch (error) {
      onToast(error instanceof ApiError ? error.message : 'No se pudo cambiar el estado.');
    }
  };

  const handleEliminar = async (id: number) => {
    if (!window.confirm('¿Seguro que deseas eliminar este producto?')) return;
    try {
      await eliminarMutation.mutateAsync(id);
      onToast('Producto eliminado.');
    } catch (error) {
      onToast(error instanceof ApiError ? error.message : 'No se pudo eliminar el producto.');
    }
  };

  return (
    <section>
      <div className="section-header-bar">
        <div className="section-header-bar__menu-title">
          <span className="section-header-bar__menu-icon" aria-hidden="true">
            🍽️
          </span>
          <div>
            <h1 className="section-header-bar__menu-h1">Gestión de Menú</h1>
            <p className="section-header-bar__menu-sub">
              Administrar la lista de platos en el restaurante (precios en Soles S/)
            </p>
          </div>
        </div>
        <button type="button" className="btn-naranja" onClick={onNuevoProducto}>
          + Añadir Nuevo Plato
        </button>
      </div>

      <div className="filtro-barra">
        <input
          type="search"
          aria-label="Buscar plato"
          placeholder="🔍 Buscar plato..."
          className="filtro-barra__search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <div className="chips-grupo">
          <button
            type="button"
            className={`chip-cat ${categoriaFiltro === 'todos' ? 'activa' : ''}`}
            onClick={() => setCategoriaFiltro('todos')}
          >
            Todos
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`chip-cat ${categoriaFiltro === cat.id ? 'activa' : ''}`}
              onClick={() => setCategoriaFiltro(cat.id)}
            >
              {cat.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-box activa">
          <small>Total de platos</small>
          <strong>{productos.length}</strong>
        </div>
        <div className="stat-box stat-box--venta">
          <small>En venta</small>
          <strong>{enVentaCount}</strong>
        </div>
        <div className="stat-box stat-box--pausados">
          <small>Pausados</small>
          <strong>{pausadosCount}</strong>
        </div>
        <div className="stat-box stat-box--resultados">
          <small>Resultados de búsqueda</small>
          <strong>{filtrados.length}</strong>
        </div>
      </div>

      {isLoading ? (
        <div className="card-panel admin-empty-text">Cargando platos...</div>
      ) : (
        <div className="platos-grid">
          {filtrados.map((prod, idx) => (
            <PlatoCardAdmin
              key={prod.id}
              nombre={prod.nombre}
              descripcion={prod.descripcion ?? ''}
              precio={prod.precioActual}
              categoriaNombre={prod.categoriaNombre}
              disponible={prod.disponible}
              imagenUrl={IMAGENES_REFERENCIA[idx % IMAGENES_REFERENCIA.length]}
              onToggleDisponible={() => handleToggle(prod)}
              onEditar={() => onEditarProducto(prod)}
              onEliminar={() => handleEliminar(prod.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
