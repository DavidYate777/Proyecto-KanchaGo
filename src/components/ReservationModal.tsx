import React, { useState } from 'react';
import { X, Calendar, Clock, DollarSign } from 'lucide-react';
import type { Cancha, Horario } from '../types/database.types';
import { formatCOP, formatDateReadable } from '../utils/formatters';

interface ReservationModalProps {
  cancha: Cancha;
  horario: Horario;
  fecha: string;
  submitting: boolean;
  onClose: () => void;
  onConfirm: (notas: string) => Promise<void>;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  cancha,
  horario,
  fecha,
  submitting,
  onClose,
  onConfirm,
}) => {
  const [notas, setNotas] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onConfirm(notas);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 id="modal-title" className="text-lg font-bold text-slate-900">
            Confirmar Reservación
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 space-y-2 text-sm">
            <p className="font-bold text-emerald-950 text-base">
              {cancha.nombre} ({cancha.tipo})
            </p>
            <p className="flex items-center gap-2 text-slate-700">
              <Calendar className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Fecha: <strong>{formatDateReadable(fecha)}</strong></span>
            </p>
            <p className="flex items-center gap-2 text-slate-700">
              <Clock className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Horario: <strong>{horario.etiqueta}</strong></span>
            </p>
            <p className="flex items-center gap-2 text-slate-700 pt-1 border-t border-emerald-200/60">
              <DollarSign className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>Total a pagar: <strong className="text-emerald-800 text-base">{formatCOP(cancha.precio_hora)}</strong></span>
            </p>
          </div>

          <div>
            <label htmlFor="notas-reserva" className="block text-sm font-medium text-slate-700 mb-1">
              Notas adicionales (opcional)
            </label>
            <input
              id="notas-reserva"
              type="text"
              maxLength={200}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej: Necesitamos petos o balón..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {submitting ? 'Reservando...' : 'Confirmar Reserva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
