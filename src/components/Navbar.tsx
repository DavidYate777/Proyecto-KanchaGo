import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Trophy, LogOut, CalendarCheck, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) =>
    location.pathname === path
      ? 'bg-emerald-700 text-white'
      : 'text-emerald-100 hover:bg-emerald-800 hover:text-white';

  return (
    <header className="bg-emerald-900 text-white shadow-md">
      <nav
        aria-label="Navegación principal"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
      >
        <div className="flex items-center gap-6">
          <Link
            to={isAdmin ? '/admin/dashboard' : '/client/dashboard'}
            className="flex items-center gap-2 font-bold text-xl tracking-tight text-white focus:outline-none focus:ring-2 focus:ring-emerald-300 rounded-md px-1"
          >
            <Trophy className="w-6 h-6 text-emerald-400" aria-hidden="true" />
            <span>KanchaGo</span>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            {isAdmin ? (
              <>
                <Link
                  to="/admin/dashboard"
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition ${isActive('/admin/dashboard')}`}
                >
                  <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                  <span>Panel de Reservas</span>
                </Link>
                <Link
                  to="/admin/courts"
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition ${isActive('/admin/courts')}`}
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Gestionar Canchas</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/client/dashboard"
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition ${isActive('/client/dashboard')}`}
                >
                  <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                  <span>Reservar Cancha</span>
                </Link>
                <Link
                  to="/client/my-reservations"
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition ${isActive('/client/my-reservations')}`}
                >
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Mis Reservas</span>
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">
                {user.nombre} {user.apellido}
              </p>
              <p className="text-xs text-emerald-300 font-semibold">{user.rol_nombre}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 bg-emerald-800 hover:bg-rose-600 text-white text-sm font-medium px-3 py-2 rounded-md transition focus:outline-none focus:ring-2 focus:ring-white"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Salir</span>
          </button>
        </div>
      </nav>
    </header>
  );
};
