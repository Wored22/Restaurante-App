import { formatearMoneda } from '@/lib/format';
import {
  actualizarEstadoPedidoSesion,
  usePedidosSesion,
  type EstadoPedido,
} from '@/lib/pedidos-store';

interface SeccionPedidosProps {
  onToast: (mensaje: string) => void;
}

const ESTADOS_PEDIDO: readonly EstadoPedido[] = [
  'Recibido',
  'En preparación',
  'Listo',
  'Entregado',
];

export function SeccionPedidos({ onToast }: SeccionPedidosProps) {
  const pedidos = usePedidosSesion();

  const handleCambioEstado = (id: number, estado: EstadoPedido) => {
    actualizarEstadoPedidoSesion(id, estado);
    onToast(`Pedido #${id} marcado como "${estado}".`);
  };

  return (
    <section>
      <div className="section-header-bar">
        <h1 className="section-title-upper">PEDIDOS ENTRANTES Y ESTADO</h1>
      </div>

      {pedidos.length === 0 ? (
        <div className="card-panel admin-empty-text">
          No hay pedidos registrados aún. Puedes realizar uno desde <strong>Vista Cliente</strong>.
        </div>
      ) : (
        pedidos.map((ped) => (
          <div key={ped.id} className="pedido-card">
            <div>
              <strong>Pedido #{ped.id}</strong> — {ped.cliente} ({ped.metodoPago})
              <br />
              <small className="pedido-card__items">
                {ped.items.map((i) => `${i.cantidad}x ${i.nombre}`).join(', ')}
              </small>
              <br />
              <strong className="pedido-card__total">
                Total: S/. {formatearMoneda(ped.total)}
              </strong>
            </div>

            <select
              aria-label={`Estado del pedido ${ped.id}`}
              className="pedido-card__select"
              value={ped.estado}
              onChange={(e) => handleCambioEstado(ped.id, e.target.value as EstadoPedido)}
            >
              {ESTADOS_PEDIDO.map((est) => (
                <option key={est} value={est}>
                  {est}
                </option>
              ))}
            </select>
          </div>
        ))
      )}
    </section>
  );
}
