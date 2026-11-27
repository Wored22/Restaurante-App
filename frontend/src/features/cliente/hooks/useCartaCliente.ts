import { useQuery } from '@tanstack/react-query';
import { useUsuarioActual } from '@/features/auth';
import { obtenerCartaPublicaApi } from '@/features/cliente/api/carta.api';
import { DEFAULT_RESTAURANTE_ID } from '@/lib/env';
import { ApiError } from '@/lib/schemas';

export function useCartaPublica() {
  const { data: usuario } = useUsuarioActual();
  const restauranteId = usuario?.restauranteId ?? DEFAULT_RESTAURANTE_ID;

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
