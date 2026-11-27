import { useQuery } from '@tanstack/react-query';
import { obtenerCartaPublicaApi } from '@/features/cliente/api/carta.api';

export function useCartaPublica(restauranteId: number) {
  return useQuery({
    queryKey: ['carta-publica', restauranteId],
    queryFn: () => obtenerCartaPublicaApi(restauranteId),
  });
}
