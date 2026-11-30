import { supabase } from '../api/supabaseClient';
import type { Horario } from '../types/database.types';

export const schedulesService = {
  async getActiveSchedules(): Promise<Horario[]> {
    const { data, error } = await supabase
      .from('horarios')
      .select('*')
      .eq('estado_id', 1)
      .order('hora_inicio', { ascending: true });

    if (error) throw new Error(error.message);
    return (data || []) as Horario[];
  },
};
