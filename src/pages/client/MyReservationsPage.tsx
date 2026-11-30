import React, { useEffect, useState, useCallback } from 'react';
import { CalendarX2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import type { Reservacion } from '../../types/database.types';
import { reservationsService } from '../../services/reservations.service';
import { useAuth } from '../../hooks/useAuth';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCOP, formatDateReadable } from '../../utils/formatters';

export const MyReservationsPage: React.FC = () => {
  const { user } = useAuth();
  const [reservas, setReservas] = useState<Reservacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelingId, setCancelingId] = useState<number | null>(null);

  const loadMyReservations = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await reservationsService.getByUserId(user.id);
      setReservas(data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyReservations();
  }, [loadMyReservations]);

  const handleCancel = async (id: number) => {
    if (!user) return;
    setCancelingId(id);
    try {
      await reservationsService.updateStatus(id, 5, user.id, false); // 5 = CANCELADA
      await loadMyReservations();
    } finally {
      setCancelingId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Mis Reservaciones</h1>
          <p className="text-sm text-slate-600 mt-1">
            Historial de partidos agendados a tu nombre en KanchaGo.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Cargando tus reservas...</div>
          ) : reservas.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CalendarX2 className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
              <p className="font-semibold text-slate-700">Aún no tienes reservas registradas</p>
              <p className="text-sm text-slate-500">Ve a "Reservar Cancha" para agendar tu próximo partido.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-slate-700 font-semibold">
                  <tr>
                    <th className="px-4 py-3.5 text-left">Cancha</th>
                    <th className="px-4 py-3.5 text-left">Fecha</th>
                    <th className="px-4 py-3.5 text-left">Horario</th>
                    <th className="px-4 py-3.5 text-left">Valor</th>
                    <th className="px-4 py-3.5 text-left">Estado</th>
                    <th className="px-4 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reservas.map((res) => {
                    const canCancel = res.estado_id === 3 || res.estado_id === 4;
                    return (
                      <tr key={res.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {res.canchas?.nombre}
                          <span className="block text-xs font-normal text-slate-500">
                            {res.canchas?.tipo}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {formatDateReadable(res.fecha_reserva)}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 font-medium">
                          {res.horarios?.etiqueta}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-emerald-700">
                          {formatCOP(res.monto_total)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge statusName={res.estados?.nombre || 'CONFIRMADA'} />
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {canCancel ? (
                            <button
                              type="button"
                              disabled={cancelingId === res.id}
                              onClick={() => handleCancel(res.id)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white transition disabled:opacity-50"
                            >
                              {cancelingId === res.id ? 'Cancelando...' : 'Cancelar reserva'}
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
