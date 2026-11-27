import { z } from 'zod';

export const authResponseSchema = z.object({
  token: z.string().min(1),
  tipo: z.string(),
});

export const usuarioResponseSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  email: z.string().email(),
  roles: z.array(z.string()),
  restauranteId: z.number().nullable(),
});

export const loginFormSchema = z.object({
  email: z.string().trim().email('Ingresa un correo válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export const registroPropietarioSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  email: z.string().trim().email('Ingresa un correo válido').max(180),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .max(72)
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Debe contener letras y números'),
  telefono: z.string().trim().max(30).optional(),
});

export const registroRestauranteSchema = z.object({
  propietario: registroPropietarioSchema,
  restaurante: z.object({
    nombre: z.string().trim().min(1, 'El nombre del restaurante es obligatorio').max(150),
    direccion: z.string().trim().min(1, 'La dirección es obligatoria').max(255),
    telefono: z.string().trim().max(30).optional(),
  }),
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
export type UsuarioResponse = z.infer<typeof usuarioResponseSchema>;
export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegistroPropietarioValues = z.infer<typeof registroPropietarioSchema>;
export type RegistroRestauranteValues = z.infer<typeof registroRestauranteSchema>;

export type VistaAuth = 'login' | 'registro' | 'recuperar-1' | 'recuperar-2' | 'recuperar-3';
export type TipoCuenta = 'ADMINISTRADOR' | 'CLIENTE';

export interface AlertaAuth {
  texto: string;
  tipo: 'ok' | 'error';
}
