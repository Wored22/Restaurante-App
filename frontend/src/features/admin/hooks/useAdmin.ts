import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  actualizarCategoriaApi,
  actualizarMiRestauranteApi,
  actualizarProductoApi,
  cambiarDisponibilidadProductoApi,
  cambiarEstadoCategoriaApi,
  crearCategoriaApi,
  crearProductoApi,
  eliminarCategoriaApi,
  eliminarProductoApi,
  listarCategoriasApi,
  listarProductosApi,
  obtenerMiRestauranteApi,
} from '@/features/admin/api/admin.api';
import type {
  CategoriaPayload,
  ProductoPayload,
  RestaurantePayload,
} from '@/features/admin/types/admin.types';

export const ADMIN_KEYS = {
  restaurante: ['admin', 'mi-restaurante'] as const,
  categorias: ['admin', 'categorias'] as const,
  productos: ['admin', 'productos'] as const,
};

export function useMiRestaurante() {
  return useQuery({
    queryKey: ADMIN_KEYS.restaurante,
    queryFn: obtenerMiRestauranteApi,
  });
}

export function useActualizarMiRestaurante() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RestaurantePayload) => actualizarMiRestauranteApi(payload),
    onSuccess: (data) => {
      qc.setQueryData(ADMIN_KEYS.restaurante, data);
    },
  });
}

export function useCategoriasAdmin() {
  return useQuery({
    queryKey: ADMIN_KEYS.categorias,
    queryFn: listarCategoriasApi,
  });
}

export function useGuardarCategoria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: CategoriaPayload }) =>
      id ? actualizarCategoriaApi(id, payload) : crearCategoriaApi(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADMIN_KEYS.categorias });
    },
  });
}

export function useToggleCategoria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, activo }: { id: number; activo: boolean }) =>
      cambiarEstadoCategoriaApi(id, activo),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADMIN_KEYS.categorias });
    },
  });
}

export function useEliminarCategoria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => eliminarCategoriaApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADMIN_KEYS.categorias });
    },
  });
}

export function useProductosAdmin() {
  return useQuery({
    queryKey: ADMIN_KEYS.productos,
    queryFn: listarProductosApi,
  });
}

export function useGuardarProducto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: ProductoPayload }) =>
      id ? actualizarProductoApi(id, payload) : crearProductoApi(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADMIN_KEYS.productos });
    },
  });
}

export function useToggleProductoDisponibilidad() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, disponible }: { id: number; disponible: boolean }) =>
      cambiarDisponibilidadProductoApi(id, disponible),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADMIN_KEYS.productos });
    },
  });
}

export function useEliminarProducto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => eliminarProductoApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADMIN_KEYS.productos });
    },
  });
}
