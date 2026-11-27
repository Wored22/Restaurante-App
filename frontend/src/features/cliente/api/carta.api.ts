import { apiRequest } from '@/lib/api-client';
import { cartaResponseSchema, type CartaResponse } from '@/features/cliente/types/carta.types';

export function obtenerCartaPublicaApi(restauranteId: number): Promise<CartaResponse> {
  return apiRequest(`/restaurantes/${restauranteId}/carta`, {
    method: 'GET',
    schema: cartaResponseSchema,
    auth: false,
  });
}
