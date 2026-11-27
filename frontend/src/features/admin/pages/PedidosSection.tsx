import { toast } from 'sonner';
import { Card, SectionHeader } from '@/components';
import { formatearMoneda } from '@/lib/format';
import {
  actualizarEstadoPedidoSesion,
  usePedidosSesion,
  type EstadoPedido,
} from '@/lib/pedidos-store';

const ESTADOS_PEDIDO: readonly EstadoPedido[] = [
  'Recibido',
  'En preparación',
  'Listo',
  'Entregado',
];

export function PedidosSection() {
  const pedidos = usePedidosSesion();

  const handleCambioEstado = (id: number, estado: EstadoPedido) => {
    actualizarEstadoPedidoSesion(id, estado);
    toast.success(`Pedido #${id} marcado como "${estado}".`);
  };

  return (
    <section>
      <SectionHeader title="PEDIDOS ENTRANTES Y ESTADO" />

      {pedidos.length === 0 ? (
        <Card className="text-muted-foreground">
          No hay pedidos registrados aún. Puedes realizar uno desde <strong>Vista Cliente</strong>.
        </Card>
      ) : (
        <div className="flex flex-col gap-3.5">
          {pedidos.map((ped) => (
            <Card key={ped.id} className="p-4 flex justify-between items-center flex-wrap gap-4">
              <div className="min-w-0">
                <strong className="text-foreground">Pedido #{ped.id}</strong> — {ped.cliente} (
                {ped.metodoPago})
                <br />
                <small className="text-muted-foreground">
                  {ped.items.map((i) => `${i.cantidad}x ${i.nombre}`).join(', ')}
                </small>
                <br />
                <strong className="text-primary">Total: S/. {formatearMoneda(ped.total)}</strong>
              </div>

              <select
                aria-label={`Estado del pedido ${ped.id}`}
                className="px-3 py-2 rounded-lg border border-input-border bg-muted text-sm text-foreground focus:outline-none focus:border-primary"
                value={ped.estado}
                onChange={(e) => handleCambioEstado(ped.id, e.target.value as EstadoPedido)}
              >
                {ESTADOS_PEDIDO.map((est) => (
                  <option key={est} value={est}>
                    {est}
                  </option>
                ))}
              </select>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
