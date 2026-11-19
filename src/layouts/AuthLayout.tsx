import React from 'react';
import { Trophy } from 'lucide-react';

export const AuthLayout: React.FC<{ children: React.ReactNode; title: string; subtitle: string }> = ({
  children,
  title,
  subtitle,
}) => {
  return (
    <main className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-600 text-white shadow-lg mb-4">
          <Trophy className="w-8 h-8" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">KanchaGo</h1>
        <p className="mt-2 text-sm text-slate-300">{subtitle}</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 mb-6">{title}</h2>
          {children}
        </div>
      </div>
    </main>
  );
};
