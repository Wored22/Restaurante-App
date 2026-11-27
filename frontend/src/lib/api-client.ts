import { z } from 'zod';
import { API_BASE_URL } from '@/lib/env';
import { ApiError, errorApiSchema } from '@/lib/schemas';
import { obtenerToken } from '@/lib/session';

interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  schema?: z.ZodType<T>;
  auth?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  const { method = 'GET', body, schema, auth = true } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = obtenerToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let mensaje = `Error ${response.status} al comunicarse con el servidor.`;
    let detalles: Record<string, string> | null = null;
    try {
      const json: unknown = await response.json();
      const parsedError = errorApiSchema.safeParse(json);
      if (parsedError.success) {
        mensaje = parsedError.data.mensaje;
        detalles = parsedError.data.detalles ?? null;
      }
    } catch {
      // Sin cuerpo JSON válido.
    }
    throw new ApiError(response.status, mensaje, detalles);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data: unknown = await response.json();
  if (!schema) {
    return data as T;
  }

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError(500, 'La respuesta del servidor no coincide con el contrato esperado.');
  }
  return parsed.data;
}
