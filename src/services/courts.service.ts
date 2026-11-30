import { supabase } from '../api/supabaseClient';
import type { Cancha } from '../types/database.types';
import { sanitizeText } from '../utils/validators';

export interface CanchaInput {
  nombre: string;
  tipo: string;
  precio_hora: number;
  techada: boolean;
  descripcion: string;
  estado_id: number;
}

export const courtsService = {
  async getAll(): Promise<Cancha[]> {
    const { data, error } = await supabase
      .from('canchas')
      .select('*, estados(id, nombre, modulo)')
      .order('id', { ascending: true });

    if (error) throw new Error(error.message);
    return (data || []) as Cancha[];
  },

  async create(input: CanchaInput): Promise<Cancha> {
    const { data, error } = await supabase
      .from('canchas')
      .insert({
        nombre: sanitizeText(input.nombre),
        tipo: sanitizeText(input.tipo),
        precio_hora: Number(input.precio_hora),
        techada: input.techada,
        descripcion: sanitizeText(input.descripcion),
        estado_id: input.estado_id,
      })
      .select('*, estados(id, nombre, modulo)')
      .single();

    if (error) throw new Error(error.message);
    return data as Cancha;
  },

  async update(id: number, input: Partial<CanchaInput>): Promise<Cancha> {
    const payload: Record<string, unknown> = { actualizado_en: new Date().toISOString() };
    if (input.nombre !== undefined) payload.nombre = sanitizeText(input.nombre);
    if (input.tipo !== undefined) payload.tipo = sanitizeText(input.tipo);
    if (input.precio_hora !== undefined) payload.precio_hora = Number(input.precio_hora);
    if (input.techada !== undefined) payload.techada = input.techada;
    if (input.descripcion !== undefined) payload.descripcion = sanitizeText(input.descripcion);
    if (input.estado_id !== undefined) payload.estado_id = input.estado_id;

    const { data, error } = await supabase
      .from('canchas')
      .update(payload)
      .eq('id', id)
      .select('*, estados(id, nombre, modulo)')
      .single();

    if (error) throw new Error(error.message);
    return data as Cancha;
  },
};
