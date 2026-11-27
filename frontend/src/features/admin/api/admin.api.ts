import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import {
  categoriaResponseSchema,
  paginaProductosSchema,
  productoResponseSchema,
  restauranteResponseSchema,
  type CategoriaPayload,
  type CategoriaResponse,
  type PaginaProductos,
  type ProductoPayload,
  type ProductoResponse,
  type RestaurantePayload,
  type RestauranteResponse,
} from '@/features/admin/types/admin.types';

export function obtenerMiRestauranteApi(): Promise<RestauranteResponse> {
  return apiRequest('/restaurantes/mi-restaurante', {
    method: 'GET',
    schema: restauranteResponseSchema,
  });
}

export function actualizarMiRestauranteApi(
  payload: RestaurantePayload,
): Promise<RestauranteResponse> {
  return apiRequest('/restaurantes/mi-restaurante', {
    method: 'PUT',
    body: payload,
    schema: restauranteResponseSchema,
  });
}

export function listarCategoriasApi(): Promise<CategoriaResponse[]> {
  return apiRequest('/restaurantes/mi-restaurante/categorias', {
    method: 'GET',
    schema: z.array(categoriaResponseSchema),
  });
}

export function crearCategoriaApi(payload: CategoriaPayload): Promise<CategoriaResponse> {
  return apiRequest('/restaurantes/mi-restaurante/categorias', {
    method: 'POST',
    body: payload,
    schema: categoriaResponseSchema,
  });
}

export function actualizarCategoriaApi(
  id: number,
  payload: CategoriaPayload,
): Promise<CategoriaResponse> {
  return apiRequest(`/restaurantes/mi-restaurante/categorias/${id}`, {
    method: 'PUT',
    body: payload,
    schema: categoriaResponseSchema,
  });
}

export function cambiarEstadoCategoriaApi(
  id: number,
  activo: boolean,
): Promise<CategoriaResponse> {
  return apiRequest(`/restaurantes/mi-restaurante/categorias/${id}/estado`, {
    method: 'PATCH',
    body: { activo },
    schema: categoriaResponseSchema,
  });
}

export function eliminarCategoriaApi(id: number): Promise<void> {
  return apiRequest(`/restaurantes/mi-restaurante/categorias/${id}`, {
    method: 'DELETE',
  });
}

export function listarProductosApi(): Promise<PaginaProductos> {
  return apiRequest('/restaurantes/mi-restaurante/productos?size=100&sort=nombre', {
    method: 'GET',
    schema: paginaProductosSchema,
  });
}

export function crearProductoApi(payload: ProductoPayload): Promise<ProductoResponse> {
  return apiRequest('/restaurantes/mi-restaurante/productos', {
    method: 'POST',
    body: payload,
    schema: productoResponseSchema,
  });
}

export function actualizarProductoApi(
  id: number,
  payload: ProductoPayload,
): Promise<ProductoResponse> {
  return apiRequest(`/restaurantes/mi-restaurante/productos/${id}`, {
    method: 'PUT',
    body: payload,
    schema: productoResponseSchema,
  });
}

export function cambiarDisponibilidadProductoApi(
  id: number,
  disponible: boolean,
): Promise<ProductoResponse> {
  return apiRequest(`/restaurantes/mi-restaurante/productos/${id}/disponibilidad`, {
    method: 'PATCH',
    body: { disponible },
    schema: productoResponseSchema,
  });
}

export function eliminarProductoApi(id: number): Promise<void> {
  return apiRequest(`/restaurantes/mi-restaurante/productos/${id}`, {
    method: 'DELETE',
  });
}
