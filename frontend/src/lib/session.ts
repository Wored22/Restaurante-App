import { useSyncExternalStore } from 'react';
import { z } from 'zod';

const TOKEN_KEY = 'saborsync_jwt';
const tokenSchema = z.string().min(1);

let tokenEnMemoria: string | null = leerTokenInicial();
const listeners = new Set<() => void>();

function leerTokenInicial(): string | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const parsed = tokenSchema.safeParse(raw);
    if (!parsed.success) {
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function notificar(): void {
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === TOKEN_KEY) {
      tokenEnMemoria = leerTokenInicial();
      notificar();
    }
  });
}

function suscribir(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function obtenerToken(): string | null {
  if (tokenEnMemoria) return tokenEnMemoria;
  tokenEnMemoria = leerTokenInicial();
  return tokenEnMemoria;
}

export function guardarToken(token: string): void {
  tokenEnMemoria = token;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Si el almacenamiento no está disponible, se mantiene en memoria.
  }
  notificar();
}

export function limpiarToken(): void {
  tokenEnMemoria = null;
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignorar si no está disponible.
  }
  notificar();
}

export function useTokenSesion(): string | null {
  return useSyncExternalStore(suscribir, obtenerToken, obtenerToken);
}
