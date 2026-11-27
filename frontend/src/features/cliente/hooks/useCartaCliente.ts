import { useQuery } from '@tanstack/react-query';
import { obtenerCartaPublicaApi } from '@/features/cliente/api/carta.api';
import { ApiError } from '@/lib/schemas';

export function useCartaPublica(restauranteId: number) {
  return useQuery({
    queryKey: ['carta-publica', restauranteId],
    queryFn: () => obtenerCartaPublicaApi(restauranteId),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && [400, 401, 403, 404].includes(error.status)) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
