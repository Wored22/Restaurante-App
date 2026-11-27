import { apiRequest } from '@/lib/api-client';
import {
  authResponseSchema,
  usuarioResponseSchema,
  type AuthResponse,
  type LoginFormValues,
  type RegistroPropietarioValues,
  type RegistroRestauranteValues,
  type UsuarioResponse,
} from '@/features/auth/types/auth.types';

export function loginApi(payload: LoginFormValues): Promise<AuthResponse> {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
    schema: authResponseSchema,
    auth: false,
  });
}

export function registrarClienteApi(payload: RegistroPropietarioValues): Promise<AuthResponse> {
  return apiRequest('/auth/registro', {
    method: 'POST',
    body: payload,
    schema: authResponseSchema,
    auth: false,
  });
}

export function registrarRestauranteApi(payload: RegistroRestauranteValues): Promise<AuthResponse> {
  return apiRequest('/auth/registro-restaurante', {
    method: 'POST',
    body: payload,
    schema: authResponseSchema,
    auth: false,
  });
}

export function obtenerMiPerfilApi(): Promise<UsuarioResponse> {
  return apiRequest('/usuarios/me', {
    method: 'GET',
    schema: usuarioResponseSchema,
  });
}
