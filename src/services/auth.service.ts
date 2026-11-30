import { supabase } from '../api/supabaseClient';
import type { Usuario } from '../types/database.types';
import { sanitizeText } from '../utils/validators';

export interface RegisterPayload {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  password: string;
}

export const authService = {
  async login(email: string, password: string): Promise<Usuario> {
    const { data, error } = await supabase.rpc('iniciar_sesion', {
      p_email: sanitizeText(email).toLowerCase(),
      p_password: password,
    });

    if (error) {
      throw new Error(error.message || 'Error al iniciar sesión');
    }

    return data as Usuario;
  },

  async register(payload: RegisterPayload): Promise<Usuario> {
    const { data, error } = await supabase.rpc('registrar_usuario', {
      p_nombre: sanitizeText(payload.nombre),
      p_apellido: sanitizeText(payload.apellido),
      p_email: sanitizeText(payload.email).toLowerCase(),
      p_telefono: sanitizeText(payload.telefono),
      p_password: payload.password,
    });

    if (error) {
      throw new Error(error.message || 'Error al registrar usuario');
    }

    return data as Usuario;
  },
};
