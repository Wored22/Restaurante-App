import { z } from 'zod';
import { crearPaginaSchema } from '@/lib/schemas';

export const restauranteResponseSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  direccion: z.string().nullable(),
  telefono: z.string().nullable(),
  activo: z.boolean(),
  creadoAt: z.string().optional(),
});

export const categoriaResponseSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  orden: z.number(),
  activo: z.boolean(),
});

export const productoResponseSchema = z.object({
  id: z.number(),
  categoriaId: z.number(),
  categoriaNombre: z.string(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  precioActual: z.number(),
  disponible: z.boolean(),
  creadoAt: z.string().optional(),
  actualizadoAt: z.string().optional(),
});

export const paginaProductosSchema = crearPaginaSchema(productoResponseSchema);

export type RestauranteResponse = z.infer<typeof restauranteResponseSchema>;
export type CategoriaResponse = z.infer<typeof categoriaResponseSchema>;
export type ProductoResponse = z.infer<typeof productoResponseSchema>;
export type PaginaProductos = z.infer<typeof paginaProductosSchema>;

export interface RestaurantePayload {
  nombre: string;
  direccion: string;
  telefono?: string;
}

export interface CategoriaPayload {
  nombre: string;
  descripcion?: string;
  orden?: number;
}

export interface ProductoPayload {
  categoriaId: number;
  nombre: string;
  descripcion?: string;
  precioActual: number;
  disponible?: boolean;
}

export type SeccionAdmin = 'cuenta' | 'categorias' | 'carta' | 'anadir' | 'pedidos';
