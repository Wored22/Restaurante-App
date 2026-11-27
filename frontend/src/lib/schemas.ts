import { z } from 'zod';

export const errorApiSchema = z.object({
  fecha: z.string().optional(),
  estado: z.number(),
  error: z.string(),
  mensaje: z.string(),
  detalles: z.record(z.string(), z.string()).nullable().optional(),
});

export type ErrorApi = z.infer<typeof errorApiSchema>;

export function crearPaginaSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    contenido: z.array(itemSchema),
    pagina: z.number(),
    tamano: z.number(),
    totalElementos: z.number(),
    totalPaginas: z.number(),
  });
}

export class ApiError extends Error {
  readonly status: number;
  readonly detalles: Record<string, string> | null;

  constructor(status: number, mensaje: string, detalles: Record<string, string> | null = null) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.detalles = detalles;
  }
}
