import { z } from 'zod';

export const productoCartaSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  precio: z.number(),
});

export const categoriaCartaSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  productos: z.array(productoCartaSchema),
});

export const cartaResponseSchema = z.object({
  restauranteId: z.number(),
  restaurante: z.string(),
  categorias: z.array(categoriaCartaSchema),
});

export type ProductoCarta = z.infer<typeof productoCartaSchema>;
export type CategoriaCarta = z.infer<typeof categoriaCartaSchema>;
export type CartaResponse = z.infer<typeof cartaResponseSchema>;
