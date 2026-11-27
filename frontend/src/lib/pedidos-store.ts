import { useSyncExternalStore } from 'react';

export type EstadoPedido = 'Recibido' | 'En preparación' | 'Listo' | 'Entregado';

export interface ItemPedido {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
}

export interface PedidoSesion {
  id: number;
  cliente: string;
  metodoPago: string;
  items: ItemPedido[];
  total: number;
  estado: EstadoPedido;
}

let pedidos: PedidoSesion[] = [];
const listeners = new Set<() => void>();

function notificar(): void {
  listeners.forEach((listener) => listener());
}

function suscribir(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function obtenerSnapshot(): PedidoSesion[] {
  return pedidos;
}

export function registrarPedidoSesion(
  cliente: string,
  metodoPago: string,
  items: ItemPedido[],
): PedidoSesion {
  const total = items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  const nuevo: PedidoSesion = {
    id: 100 + pedidos.length + 1,
    cliente: cliente.trim() || 'Cliente',
    metodoPago,
    items: items.map((item) => ({ ...item })),
    total,
    estado: 'Recibido',
  };
  pedidos = [nuevo, ...pedidos];
  notificar();
  return nuevo;
}

export function actualizarEstadoPedidoSesion(id: number, estado: EstadoPedido): void {
  pedidos = pedidos.map((ped) => (ped.id === id ? { ...ped, estado } : ped));
  notificar();
}

export function usePedidosSesion(): PedidoSesion[] {
  return useSyncExternalStore(suscribir, obtenerSnapshot, obtenerSnapshot);
}
