import React from 'react';
import { Umbrella, Sun, Users, CheckCircle2 } from 'lucide-react';
import type { Cancha } from '../types/database.types';
import { formatCOP } from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface CourtCardProps {
  cancha: Cancha;
  isSelected: boolean;
  onSelect: (cancha: Cancha) => void;
}

export const CourtCard: React.FC<CourtCardProps> = ({ cancha, isSelected, onSelect }) => {
  const statusName = cancha.estados?.nombre || (cancha.estado_id === 1 ? 'DISPONIBLE' : 'MANTENIMIENTO');
  const isAvailable = cancha.estado_id === 1;

  return (
    <article
      className={`rounded-xl border p-5 transition flex flex-col justify-between bg-white shadow-sm ${
        isSelected
          ? 'border-emerald-600 ring-2 ring-emerald-500/30'
          : 'border-slate-200 hover:border-emerald-400'
      } ${!isAvailable ? 'opacity-70 bg-slate-50' : ''}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-lg font-bold text-slate-900">{cancha.nombre}</h3>
          <StatusBadge statusName={statusName} />
        </div>

        <div className="flex flex-wrap gap-2 mb-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-md">
            <Users className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            {cancha.tipo}
          </span>
          <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-md">
            {cancha.techada ? (
              <>
                <Umbrella className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                Techada
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                Descubierta
              </>
            )}
          </span>
        </div>

        {cancha.descripcion && (
          <p className="text-sm text-slate-600 mb-4 line-clamp-2">{cancha.descripcion}</p>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-xs text-slate-500 block">Tarifa por hora</span>
          <span className="text-lg font-extrabold text-emerald-700">
            {formatCOP(cancha.precio_hora)}
          </span>
        </div>

        <button
          type="button"
          disabled={!isAvailable}
          onClick={() => onSelect(cancha)}
          aria-pressed={isSelected}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
            !isAvailable
              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
              : isSelected
              ? 'bg-emerald-700 text-white'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white'
          }`}
        >
          {isSelected && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
          <span>{!isAvailable ? 'No disponible' : isSelected ? 'Seleccionada' : 'Ver horarios'}</span>
        </button>
      </div>
    </article>
  );
};
