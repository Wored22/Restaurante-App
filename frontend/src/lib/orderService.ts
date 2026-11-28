import { z } from 'zod';

export const ORDER_STATUSES = [
  'Pendiente',
  'En preparación',
  'Listo',
  'Entregado',
  'Cancelado',
] as const;

export const orderStatusSchema = z.enum(ORDER_STATUSES);

export const orderItemSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  precio: z.number(),
  cantidad: z.number().int().positive(),
});

export const orderSchema = z.object({
  id: z.number(),
  cliente: z.string(),
  mesa: z.string().optional(),
  metodoPago: z.string(),
  items: z.array(orderItemSchema),
  total: z.number(),
  estado: orderStatusSchema,
  creadoAt: z.string(),
});

const ordersListSchema = z.array(orderSchema);

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export type Order = z.infer<typeof orderSchema>;

export interface CreateOrderInput {
  cliente: string;
  mesa?: string;
  metodoPago: string;
  items: OrderItem[];
}

const STORAGE_KEY = 'saborsync_orders';
const LOCAL_EVENT = 'saborsync:orders-updated';

function leerOrdenesStorage(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsedJson: unknown = JSON.parse(raw);
    const validated = ordersListSchema.safeParse(parsedJson);
    if (!validated.success) {
      return [];
    }
    return validated.data;
  } catch {
    return [];
  }
}

function guardarOrdenesStorage(orders: Order[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    window.dispatchEvent(new CustomEvent(LOCAL_EVENT));
  } catch {
    // Si localStorage no está disponible, se omite la persistencia.
  }
}

export const orderService = {
  async getOrders(): Promise<Order[]> {
    return leerOrdenesStorage();
  },

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const actuales = leerOrdenesStorage();
    const maxId = actuales.reduce((max, order) => Math.max(max, order.id), 100);
    const total = input.items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    const nuevaOrden: Order = {
      id: maxId + 1,
      cliente: input.cliente.trim() || 'Cliente',
      mesa: input.mesa?.trim() || undefined,
      metodoPago: input.metodoPago,
      items: input.items.map((item) => ({ ...item })),
      total,
      estado: 'Pendiente',
      creadoAt: new Date().toISOString(),
    };

    guardarOrdenesStorage([nuevaOrden, ...actuales]);
    return nuevaOrden;
  },

  async updateOrderStatus(id: number, estado: OrderStatus): Promise<Order> {
    const actuales = leerOrdenesStorage();
    let actualizada: Order | null = null;

    const siguientes = actuales.map((order) => {
      if (order.id !== id) return order;
      actualizada = { ...order, estado };
      return actualizada;
    });

    if (!actualizada) {
      throw new Error(`No se encontró el pedido #${id}.`);
    }

    guardarOrdenesStorage(siguientes);
    return actualizada;
  },

  subscribe(callback: () => void): () => void {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        callback();
      }
    };
    const handleLocal = () => callback();

    window.addEventListener('storage', handleStorage);
    window.addEventListener(LOCAL_EVENT, handleLocal);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(LOCAL_EVENT, handleLocal);
    };
  },
};
