import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trophy,
  User,
  Building2,
  AtSign,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const LoginPage: React.FC = () => {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const [selectedRoleTab, setSelectedRoleTab] = useState<'CLIENTE' | 'ADMIN'>('CLIENTE');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTabChange = (tab: 'CLIENTE' | 'ADMIN') => {
    setSelectedRoleTab(tab);
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await login(email, password);

      if (user.rol_nombre !== selectedRoleTab) {
        logout();
        setError(
          selectedRoleTab === 'CLIENTE'
            ? 'Esta cuenta pertenece a un Administrador/Club. Cambia a la pestaña "Soy Club / Admin" para ingresar.'
            : 'Esta cuenta pertenece a un Jugador. Cambia a la pestaña "Soy Jugador" para ingresar.'
        );
        return;
      }

      if (user.rol_nombre === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/client/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-200/80">
        
        {/* Panel Izquierdo: Identidad y Propuesta de Valor */}
        <div className="lg:col-span-5 relative bg-[#0f1c2e] text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_55%)] pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

          {/* Header superior: Logo + Badge en vivo */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/25">
                <Trophy className="w-5 h-5 text-slate-950" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                Kancha<span className="text-emerald-400">Go</span>
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700/80 text-[10px] font-bold tracking-wider uppercase text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Reserva en vivo
            </span>
          </div>

          {/* Copy principal */}
          <div className="relative z-10 my-10 lg:my-0">
            <p className="text-xs font-bold tracking-widest uppercase text-emerald-400 mb-3">
              Plataforma deportiva oficial
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-[1.15] tracking-tight text-white">
              Tu cancha lista en segundos.{' '}
              <span className="block text-emerald-400 mt-1">
                Reserva, juega y compite.
              </span>
            </h1>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              Conéctate al instante con los mejores complejos de fútbol y pádel de tu ciudad. Disponibilidad en tiempo real sin llamadas ni demoras.
            </p>
          </div>

          {/* Métricas inferiores */}
          <div className="relative z-10 grid grid-cols-2 gap-6 pt-6 border-t border-slate-800">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">
                14k<span className="text-emerald-400">+</span>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Deportistas activos</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">
                180<span className="text-emerald-400">+</span>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Canchas premium</p>
            </div>
          </div>
        </div>

        {/* Panel Derecho: Formulario de Acceso */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Bienvenido
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Ingresa a tu cuenta para gestionar tus partidos
            </p>

            {/* Selector visual de perfil (Jugador / Club Admin) */}
            <div className="mt-6 p-1 bg-slate-100 rounded-xl grid grid-cols-2 gap-1 border border-slate-200/70">
              <button
                type="button"
                onClick={() => handleTabChange('CLIENTE')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  selectedRoleTab === 'CLIENTE'
                    ? 'bg-[#0f1c2e] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="w-4 h-4" />
                Soy Jugador
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('ADMIN')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  selectedRoleTab === 'ADMIN'
                    ? 'bg-[#0f1c2e] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-4 h-4" />
                Soy Club / Admin
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {/* Campo Correo */}
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Correo electrónico
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <AtSign className="w-4 h-4" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      selectedRoleTab === 'ADMIN' ? 'admin@tucancha.com' : 'tu@email.com'
                    }
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                  />
                </div>
              </div>

              {/* Campo Contraseña */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="block text-xs font-bold text-slate-700">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setError('Contacta al administrador del complejo para restablecer tu clave.')
                    }
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    ¿Olvidaste tu clave?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Mostrar u ocultar contraseña"
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Recordar datos + Badge SSL */}
              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Recordar mis datos
                </label>

                <span className="inline-flex items-center gap-1 text-slate-400 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  256-bit SSL
                </span>
              </div>

              {/* Botón Principal */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 disabled:opacity-50 transition flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
              >
                <span>{loading ? 'Verificando acceso...' : 'Iniciar Sesión'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {/* Enlace a Registro */}
            <div className="mt-7 pt-5 border-t border-slate-100 text-center text-xs sm:text-sm text-slate-500">
              ¿No tienes una cuenta aún?{' '}
              <Link
                to="/register"
                className="font-bold text-emerald-600 hover:text-emerald-700 transition"
              >
                Regístrate gratis
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};