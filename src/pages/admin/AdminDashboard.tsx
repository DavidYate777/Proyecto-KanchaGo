import React, { useEffect, useState, useCallback } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import type { Reservacion } from '../../types/database.types';
import { reservationsService } from '../../services/reservations.service';
import { useAuth } from '../../hooks/useAuth';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCOP, formatDateReadable } from '../../utils/formatters';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [reservas, setReservas] = useState<Reservacion[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reservationsService.getAll();
      setReservas(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleStatusChange = async (reservationId: number, newStatusId: number) => {
    if (!user) return;
    await reservationsService.updateStatus(reservationId, newStatusId, user.id, true);
    await loadAll();
  };

  const totalIngresos = reservas
    .filter((r) => r.estado_id === 4 || r.estado_id === 6)
    .reduce((acc, r) => acc + Number(r.monto_total), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Panel de Administración</h1>
            <p className="text-sm text-slate-600 mt-1">
              Control general de reservaciones y recaudos de KanchaGo.
            </p>
          </div>

          <div className="bg-emerald-900 text-white px-5 py-3 rounded-xl shadow-xs">
            <span className="text-xs text-emerald-300 block">Ingresos Confirmados / Completados</span>
            <span className="text-xl font-extrabold">{formatCOP(totalIngresos)}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Cargando agenda general...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-slate-700 font-semibold">
                  <tr>
                    <th className="px-4 py-3.5 text-left">ID</th>
                    <th className="px-4 py-3.5 text-left">Cliente</th>
                    <th className="px-4 py-3.5 text-left">Cancha</th>
                    <th className="px-4 py-3.5 text-left">Fecha y Horario</th>
                    <th className="px-4 py-3.5 text-left">Monto</th>
                    <th className="px-4 py-3.5 text-left">Estado</th>
                    <th className="px-4 py-3.5 text-right">Gestión</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reservas.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">#{res.id}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {res.usuarios?.nombre} {res.usuarios?.apellido}
                        </p>
                        <p className="text-xs text-slate-500">{res.usuarios?.telefono || res.usuarios?.email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-800">{res.canchas?.nombre}</td>
                      <td className="px-4 py-3.5">
                        <span className="block font-medium text-slate-800">
                          {formatDateReadable(res.fecha_reserva)}
                        </span>
                        <span className="text-xs text-slate-500">{res.horarios?.etiqueta}</span>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-emerald-700">
                        {formatCOP(res.monto_total)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge statusName={res.estados?.nombre || 'CONFIRMADA'} />
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-2">
                        {res.estado_id !== 6 && res.estado_id !== 5 && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(res.id, 6)}
                            className="px-2.5 py-1 rounded-md text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white transition"
                          >
                            Completar
                          </button>
                        )}
                        {res.estado_id !== 5 && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(res.id, 5)}
                            className="px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white transition"
                          >
                            Anular
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
