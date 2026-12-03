import { supabase } from '../api/supabaseClient';
import type { Reservacion } from '../types/database.types';
import { sanitizeText } from '../utils/validators';
import { getTomorrowISO } from '../utils/formatters';

export interface CreateReservationInput {
  usuario_id: number;
  cancha_id: number;
  horario_id: number;
  fecha_reserva: string;
  monto_total: number;
  notas?: string;
}

export const reservationsService = {
  // Consulta los IDs de horarios ya ocupados (no cancelados) para una cancha y fecha
  async getOccupiedScheduleIds(canchaId: number, fecha: string): Promise<number[]> {
    const { data, error } = await supabase
      .from('reservaciones')
      .select('horario_id')
      .eq('cancha_id', canchaId)
      .eq('fecha_reserva', fecha)
      .neq('estado_id', 5); // 5 = CANCELADA

    if (error) throw new Error(error.message);
    return (data || []).map((r) => r.horario_id);
  },

  // Crear nueva reserva validando anticipación mínima de 1 día y disponibilidad
  async create(input: CreateReservationInput): Promise<Reservacion> {
    const minDate = getTomorrowISO();
    if (input.fecha_reserva < minDate) {
      throw new Error(
        `Las reservas deben realizarse con al menos 1 día de anticipación (a partir del ${minDate}).`
      );
    }

    const ocupados = await this.getOccupiedScheduleIds(input.cancha_id, input.fecha_reserva);
    if (ocupados.includes(input.horario_id)) {
      throw new Error('Esta franja horaria acaba de ser reservada por otro jugador.');
    }

    const { data, error } = await supabase
      .from('reservaciones')
      .insert({
        usuario_id: input.usuario_id,
        cancha_id: input.cancha_id,
        horario_id: input.horario_id,
        estado_id: 4, // 4 = CONFIRMADA
        fecha_reserva: input.fecha_reserva,
        monto_total: input.monto_total,
        notas: input.notas ? sanitizeText(input.notas) : null,
      })
      .select('*, canchas(*), horarios(*), estados(*)')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('El horario seleccionado ya no está disponible.');
      }
      throw new Error(error.message);
    }

    return data as Reservacion;
  },

  // Ownership: Obtener solo las reservas del usuario autenticado
  async getByUserId(usuarioId: number): Promise<Reservacion[]> {
    const { data, error } = await supabase
      .from('reservaciones')
      .select('*, canchas(*), horarios(*), estados(*)')
      .eq('usuario_id', usuarioId)
      .order('fecha_reserva', { ascending: false })
      .order('id', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []) as Reservacion[];
  },

  // Admin: Obtener todas las reservas del complejo
  async getAll(): Promise<Reservacion[]> {
    const { data, error } = await supabase
      .from('reservaciones')
      .select('*, canchas(*), horarios(*), estados(*), usuarios(id, nombre, apellido, email, telefono)')
      .order('fecha_reserva', { ascending: false })
      .order('id', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []) as Reservacion[];
  },

  // Cambiar estado de reserva (Cancelar / Completar / Confirmar) con validación de Ownership
  async updateStatus(
    reservationId: number,
    newStatusId: number,
    currentUserId: number,
    isAdmin: boolean
  ): Promise<void> {
    let query = supabase
      .from('reservaciones')
      .update({ estado_id: newStatusId, actualizado_en: new Date().toISOString() })
      .eq('id', reservationId);

    if (!isAdmin) {
      query = query.eq('usuario_id', currentUserId);
    }

    const { error } = await query;
    if (error) throw new Error(error.message);
  },
};
