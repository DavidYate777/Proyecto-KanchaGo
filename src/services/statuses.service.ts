import { supabase } from '../api/supabaseClient';
import type { Estado } from '../types/database.types';

export const statusesService = {
  async getAll(): Promise<Estado[]> {
    const { data, error } = await supabase
      .from('estados')
      .select('*')
      .order('id', { ascending: true });

    if (error) throw new Error(error.message);
    return (data || []) as Estado[];
  },
};
