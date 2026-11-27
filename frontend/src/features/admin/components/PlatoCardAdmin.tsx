import { formatearMoneda } from '@/lib/format';

interface PlatoCardAdminProps {
  nombre: string;
  descripcion: string;
  precio: number;
  categoriaNombre: string;
  disponible: boolean;
  imagenUrl: string;
  esPreview?: boolean;
  onToggleDisponible?: () => void;
  onEditar?: () => void;
  onEliminar?: () => void;
}

export function PlatoCardAdmin({
  nombre,
  descripcion,
  precio,
  categoriaNombre,
  disponible,
  imagenUrl,
  esPreview = false,
  onToggleDisponible,
  onEditar,
  onEliminar,
}: PlatoCardAdminProps) {
  return (
    <article className={`plato-card ${esPreview ? 'plato-card--preview' : ''}`}>
      <div className="plato-img-wrap">
        <img src={imagenUrl} alt={nombre} width={320} height={155} />
        <span className="tag-cat">{categoriaNombre}</span>
      </div>
      <div className="plato-body">
        <div>
          <h3 className="plato-body__title">{nombre}</h3>
          <p className="plato-body__desc">{descripcion}</p>
        </div>

        <div>
          <div className="plato-meta">
            <span className="plato-meta__precio">
              {esPreview ? `S/. ${formatearMoneda(precio)}` : `S/ ${formatearMoneda(precio)}`}
            </span>
            <span className={disponible ? 'estado-venta' : 'estado-pausado'}>
              {disponible ? 'En venta' : 'Pausado'}
            </span>
          </div>

          {!esPreview && (
            <div className="plato-acciones">
              <button type="button" className="btn-pausar" onClick={onToggleDisponible}>
                {disponible ? '⏸ Pausar venta' : '▶ Activar venta'}
              </button>
              <button
                type="button"
                className="btn-icon-accion"
                title="Editar"
                aria-label={`Editar ${nombre}`}
                onClick={onEditar}
              >
                ✏️
              </button>
              <button
                type="button"
                className="btn-icon-accion"
                title="Eliminar"
                aria-label={`Eliminar ${nombre}`}
                onClick={onEliminar}
              >
                🗑️
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
