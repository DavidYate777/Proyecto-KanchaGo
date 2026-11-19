import React from 'react';

interface StatusBadgeProps {
  statusName: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ statusName }) => {
  const normalized = statusName.toUpperCase();

  const stylesMap: Record<string, string> = {
    DISPONIBLE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    CONFIRMADA: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    PENDIENTE: 'bg-amber-100 text-amber-800 border-amber-200',
    MANTENIMIENTO: 'bg-rose-100 text-rose-800 border-rose-200',
    CANCELADA: 'bg-slate-200 text-slate-700 border-slate-300',
    COMPLETADA: 'bg-sky-100 text-sky-800 border-sky-200',
  };

  const badgeStyle = stylesMap[normalized] || 'bg-slate-100 text-slate-800 border-slate-200';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle}`}
    >
      {normalized}
    </span>
  );
};
