export function formatearMoneda(valor: number): string {
  return valor.toFixed(2);
}

export function esUrlSegura(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
