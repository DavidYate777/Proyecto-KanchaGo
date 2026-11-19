import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const UnauthorizedPage: React.FC = () => {
  const { isAdmin } = useAuth();

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
      <ShieldAlert className="w-16 h-16 text-rose-600 mb-4" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-slate-900">Acceso Denegado (403)</h1>
      <p className="text-slate-600 mt-2 max-w-md">
        No tienes permisos para acceder a esta sección según tu rol actual.
      </p>
      <Link
        to={isAdmin ? '/admin/dashboard' : '/client/dashboard'}
        className="mt-6 px-5 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition"
      >
        Volver a mi panel principal
      </Link>
    </main>
  );
};
