import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  loginApi,
  obtenerMiPerfilApi,
  registrarClienteApi,
  registrarRestauranteApi,
} from '@/features/auth/api/auth.api';
import type {
  LoginFormValues,
  RegistroPropietarioValues,
  RegistroRestauranteValues,
  UsuarioResponse,
} from '@/features/auth/types/auth.types';
import { guardarToken, limpiarToken, obtenerToken } from '@/lib/session';

export const USUARIO_QUERY_KEY = ['usuario', 'me'] as const;

export function useUsuarioActual() {
  const tieneToken = Boolean(obtenerToken());
  return useQuery({
    queryKey: USUARIO_QUERY_KEY,
    queryFn: obtenerMiPerfilApi,
    enabled: tieneToken,
    retry: false,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LoginFormValues): Promise<UsuarioResponse> => {
      const auth = await loginApi(payload);
      guardarToken(auth.token);
      const perfil = await obtenerMiPerfilApi();
      queryClient.setQueryData(USUARIO_QUERY_KEY, perfil);
      return perfil;
    },
    onError: () => {
      limpiarToken();
    },
  });
}

export function useRegistroClienteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: RegistroPropietarioValues): Promise<UsuarioResponse> => {
      const auth = await registrarClienteApi(payload);
      guardarToken(auth.token);
      const perfil = await obtenerMiPerfilApi();
      queryClient.setQueryData(USUARIO_QUERY_KEY, perfil);
      return perfil;
    },
  });
}

export function useRegistroRestauranteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: RegistroRestauranteValues): Promise<UsuarioResponse> => {
      const auth = await registrarRestauranteApi(payload);
      guardarToken(auth.token);
      const perfil = await obtenerMiPerfilApi();
      queryClient.setQueryData(USUARIO_QUERY_KEY, perfil);
      return perfil;
    },
  });
}

export function useCountdown(inicial = 30) {
  const [restante, setRestante] = useState(0);

  useEffect(() => {
    if (restante <= 0) return;
    const id = window.setInterval(() => {
      setRestante((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [restante]);

  const iniciar = (segundos = inicial) => setRestante(segundos);
  const texto = `00:${restante < 10 ? `0${restante}` : restante}`;

  return { restante, texto, iniciar };
}
