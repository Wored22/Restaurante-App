import { useEffect, useSyncExternalStore } from 'react';
import { z } from 'zod';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'saborsync_theme';
const themeSchema = z.enum(['light', 'dark']);
const listeners = new Set<() => void>();

function resolverTemaInicial(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      const parsed = themeSchema.safeParse(raw);
      if (parsed.success) return parsed.data;
    }
  } catch {
    // Sin acceso a localStorage.
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

let temaActual: ThemeMode = resolverTemaInicial();

function aplicarClaseDom(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', mode === 'dark');
  document.documentElement.style.colorScheme = mode;
}

aplicarClaseDom(temaActual);

export function setThemeMode(mode: ThemeMode): void {
  temaActual = mode;
  aplicarClaseDom(mode);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignorar si localStorage falla.
  }
  listeners.forEach((listener) => listener());
}

export function toggleThemeMode(): void {
  setThemeMode(temaActual === 'light' ? 'dark' : 'light');
}

function suscribir(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme(): { theme: ThemeMode; toggleTheme: () => void } {
  const theme = useSyncExternalStore(
    suscribir,
    () => temaActual,
    () => 'light' as ThemeMode,
  );

  useEffect(() => {
    aplicarClaseDom(theme);
  }, [theme]);

  return { theme, toggleTheme: toggleThemeMode };
}
