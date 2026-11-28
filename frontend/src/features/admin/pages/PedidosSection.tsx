import { toast } from 'sonner';
import { Badge, Card, SectionHeader, Select, type SelectOption } from '@/components';
import { formatearFechaHora, formatearMoneda } from '@/lib/format';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/orderService';
import { useOrdersQuery, useUpdateOrderStatusMutation } from '@/lib/useOrders';

const STATUS_OPTIONS: readonly SelectOption[] = ORDER_STATUSES.map((status) => ({
  value: status,
  label: status,
}));

function getBadgeVariant(estado: OrderStatus) {
  switch (estado) {
    case 'Pendiente':
      return 'warning';
    case 'En preparación':
      return 'neutral';
    case 'Listo':
    case 'Entregado':
      return 'success';
    case 'Cancelado':
      return 'destructive';
  }
}

export function PedidosSection() {
  const { data: pedidos = [], isLoading } = useOrdersQuery();
  const updateStatusMutation = useUpdateOrderStatusMutation();

  const handleCambioEstado = async (id: number, estado: OrderStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id, estado });
      toast.success(`Pedido #${id} marcado como "${estado}".`);
    } catch {
      toast.error(`No se pudo actualizar el pedido #${id}.`);
    }
  };

  return (
    <section>
      <SectionHeader
        title="PEDIDOS ENTRANTES Y ESTADO"
        subtitle="Sincronizado en tiempo real con la vista cliente"
      />

      {isLoading ? (
        <Card className="text-muted-foreground">Cargando pedidos...</Card>
      ) : pedidos.length === 0 ? (
        <Card className="text-muted-foreground">
          No hay pedidos registrados aún. Puedes realizar uno desde <strong>Vista Cliente</strong>.
        </Card>
      ) : (
        <div className="flex flex-col gap-3.5">
          {pedidos.map((ped) => (
            <Card key={ped.id} className="p-5 flex justify-between items-start sm:items-center flex-wrap gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap mb-1">
                  <strong className="text-foreground text-base">Pedido #{ped.id}</strong>
                  <Badge variant={getBadgeVariant(ped.estado)}>{ped.estado}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatearFechaHora(ped.creadoAt)}
                  </span>
                </div>

                <p className="text-sm text-foreground">
                  {ped.cliente}
                  {ped.mesa ? ` · ${ped.mesa}` : ''} ·{' '}
                  <span className="text-muted-foreground">{ped.metodoPago}</span>
                </p>

                <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
                  {ped.items.map((item) => (
                    <li key={item.id}>
                      {item.cantidad}x {item.nombre} — S/. {formatearMoneda(item.precio * item.cantidad)}
                    </li>
                  ))}
                </ul>

                <p className="mt-2 text-sm font-bold text-primary">
                  Total: S/. {formatearMoneda(ped.total)}
                </p>
              </div>

              <div className="w-full sm:w-48 shrink-0">
                <Select
                  id={`estado-pedido-${ped.id}`}
                  label="Estado del pedido"
                  value={ped.estado}
                  options={STATUS_OPTIONS}
                  disabled={updateStatusMutation.isPending}
                  onChange={(e) => handleCambioEstado(ped.id, e.target.value as OrderStatus)}
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
