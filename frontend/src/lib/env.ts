import { z } from 'zod';

const DEFAULT_API_BASE_URL = 'http://localhost:8081/api';
const FALLBACK_RESTAURANTE_ID = 1;

const envSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .trim()
    .url('VITE_API_BASE_URL debe ser una URL válida (ej. http://localhost:8081/api)')
    .transform((url) => url.replace(/\/+$/, '')),
  VITE_RESTAURANTE_ID: z.coerce
    .number()
    .int()
    .positive('VITE_RESTAURANTE_ID debe ser un entero positivo'),
});

function resolverEnv() {
  const raw = {
    VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
    VITE_RESTAURANTE_ID: import.meta.env.VITE_RESTAURANTE_ID,
  };

  const parsed = envSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }

  const campos = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  console.warn(
    `[env] Variables de entorno faltantes o inválidas en frontend/.env (${campos.join(' | ')}). Se usarán valores por defecto.`,
  );

  const apiResult = envSchema.shape.VITE_API_BASE_URL.safeParse(raw.VITE_API_BASE_URL);
  const restResult = envSchema.shape.VITE_RESTAURANTE_ID.safeParse(raw.VITE_RESTAURANTE_ID);

  return {
    VITE_API_BASE_URL: apiResult.success ? apiResult.data : DEFAULT_API_BASE_URL,
    VITE_RESTAURANTE_ID: restResult.success ? restResult.data : FALLBACK_RESTAURANTE_ID,
  };
}

const env = resolverEnv();

export const API_BASE_URL = env.VITE_API_BASE_URL;
export const DEFAULT_RESTAURANTE_ID = env.VITE_RESTAURANTE_ID;

export const IMAGENES_REFERENCIA: readonly string[] = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
];

export const IMAGEN_RESTAURANTE_REFERENCIA: readonly string[] = [
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
];
