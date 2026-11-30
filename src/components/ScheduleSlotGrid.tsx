import React from 'react';
import { Clock, Moon, SunMedium } from 'lucide-react';
import type { Horario } from '../types/database.types';

interface ScheduleSlotGridProps {
  horarios: Horario[];
  occupiedIds: number[];
  loading: boolean;
  onSelectSlot: (horario: Horario) => void;
}

export const ScheduleSlotGrid: React.FC<ScheduleSlotGridProps> = ({
  horarios,
  occupiedIds,
  loading,
  onSelectSlot,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3" aria-busy="true">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="h-20 rounded-lg bg-slate-200 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
      role="region"
      aria-label="Franjas horarias disponibles"
      aria-live="polite"
    >
      {horarios.map((horario) => {
        const isOccupied = occupiedIds.includes(horario.id);

        return (
          <button
            key={horario.id}
            type="button"
            disabled={isOccupied}
            onClick={() => onSelectSlot(horario)}
            className={`p-3.5 rounded-xl border text-left transition flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              isOccupied
                ? 'bg-rose-50 border-rose-200 text-rose-400 cursor-not-allowed'
                : 'bg-white border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 text-slate-800 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <Clock
                className={`w-4 h-4 ${isOccupied ? 'text-rose-400' : 'text-emerald-600'}`}
                aria-hidden="true"
              />
              {horario.es_horario_nocturno ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                  <Moon className="w-3 h-3" aria-hidden="true" />
                  Noche
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                  <SunMedium className="w-3 h-3" aria-hidden="true" />
                  Día
                </span>
              )}
            </div>

            <span className="text-xs sm:text-sm font-bold block">{horario.etiqueta}</span>
            <span
              className={`text-xs mt-1 font-medium ${
                isOccupied ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {isOccupied ? 'Reservado' : 'Disponible'}
            </span>
          </button>
        );
      })}
    </div>
  );
};
