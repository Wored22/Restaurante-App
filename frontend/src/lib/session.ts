import { z } from 'zod';

const TOKEN_KEY = 'saborsync_jwt';
const tokenSchema = z.string().min(1);

let tokenEnMemoria: string | null = null;

export function obtenerToken(): string | null {
  if (tokenEnMemoria) return tokenEnMemoria;
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const parsed = tokenSchema.safeParse(raw);
    if (!parsed.success) {
      sessionStorage.removeItem(TOKEN_KEY);
      return null;
    }
    tokenEnMemoria = parsed.data;
    return tokenEnMemoria;
  } catch {
    return null;
  }
}

export function guardarToken(token: string): void {
  tokenEnMemoria = token;
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Si sessionStorage no está disponible, se mantiene en memoria.
  }
}

export function limpiarToken(): void {
  tokenEnMemoria = null;
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignorar si no está disponible.
  }
}
