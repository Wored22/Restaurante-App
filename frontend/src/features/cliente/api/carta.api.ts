import { apiRequest } from '@/lib/api-client';
import { DEFAULT_RESTAURANTE_ID } from '@/lib/env';
import { cartaResponseSchema, type CartaResponse } from '@/features/cliente/types/carta.types';

export function obtenerCartaPublicaApi(restauranteId?: number): Promise<CartaResponse> {
  const id = restauranteId ?? DEFAULT_RESTAURANTE_ID;
  return apiRequest(`/restaurantes/${id}/carta`, {
    method: 'GET',
    schema: cartaResponseSchema,
  });
}
