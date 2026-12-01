import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Calendar,
  CalendarX2,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Download,
  Printer,
  Repeat,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
  XCircle,
  CloudSun,
  Info,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import type { Reservacion } from '../../types/database.types';
import { reservationsService } from '../../services/reservations.service';
import { useAuth } from '../../hooks/useAuth';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCOP, formatDateReadable, getTodayISO } from '../../utils/formatters';

export const MyReservationsPage: React.FC = () => {
  const { user } = useAuth();
  const todayISO = useMemo(() => getTodayISO(), []);

  const [reservas, setReservas] = useState<Reservacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'HISTORY'>('ACTIVE');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [qrModalReserva, setQrModalReserva] = useState<Reservacion | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const qrWrapperRef = useRef<HTMLDivElement | null>(null);

  const loadMyReservations = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await reservationsService.getByUserId(user.id);
      setReservas(data);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error cargando tus reservaciones',
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyReservations();
  }, [loadMyReservations]);

  const handleCancel = async (id: number) => {
    if (!user) return;
    const confirmed = window.confirm('¿Estás seguro de que deseas cancelar esta reserva?');
    if (!confirmed) return;

    setCancelingId(id);
    setFeedback(null);
    try {
      await reservationsService.updateStatus(id, 5, user.id, false); // 5 = CANCELADA
      setFeedback({
        type: 'success',
        text: `Reserva #KG-${String(id).padStart(5, '0')} cancelada correctamente.`,
      });
      await loadMyReservations();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo cancelar la reserva',
      });
    } finally {
      setCancelingId(null);
    }
  };

  const getPassCode = (res: Reservacion) => `#KG-${String(res.id).padStart(5, '0')}`;

  // Payload real que leerá la cámara al escanear el QR
  const getQrPayload = (res: Reservacion) => {
    const params = new URLSearchParams({
      code: `KG-${String(res.id).padStart(5, '0')}`,
      cancha: res.canchas?.nombre || 'Cancha',
      tipo: res.canchas?.tipo || 'Fútbol Sintético',
      fecha: formatDateReadable(res.fecha_reserva),
      hora: res.horarios?.etiqueta || '',
      jugador: `${user?.nombre || ''} ${user?.apellido || ''}`.trim(),
      valor: formatCOP(res.monto_total),
      estado: res.estados?.nombre || 'CONFIRMADA',
      ...(res.notas ? { notas: res.notas } : {}),
    });
    return `https://davidyate777.github.io/Proyecto-KanchaGo/comprobante?${params.toString()}`;
  };

  const handleDownloadQrPng = (res: Reservacion) => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const downloadLink = document.createElement('a');
    downloadLink.href = pngUrl;
    downloadLink.download = `Pase_KanchaGo_${getPassCode(res).replace('#', '')}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleSharePass = (res: Reservacion) => {
    const code = getPassCode(res);
    const text = `⚽ Partido confirmado en KanchaGo\nCancha: ${res.canchas?.nombre} (${res.canchas?.tipo})\nFecha: ${formatDateReadable(res.fecha_reserva)}\nHorario: ${res.horarios?.etiqueta}\nPase de acceso: ${code}`;
    if (navigator.share) {
      navigator.share({ title: 'Pase KanchaGo', text }).catch(() => {});
    } else {
      handleCopyCode(text);
      setFeedback({
        type: 'success',
        text: 'Detalles del partido copiados al portapapeles para compartir con tu equipo.',
      });
    }
  };

  // Clasificación lógica basada en estado_id y fecha_reserva real
  const { featuredReserva, activeReservas, historyReservas } = useMemo(() => {
    const active = reservas
      .filter((r) => (r.estado_id === 3 || r.estado_id === 4) && r.fecha_reserva >= todayISO)
      .sort((a, b) => {
        if (a.fecha_reserva !== b.fecha_reserva) {
          return a.fecha_reserva.localeCompare(b.fecha_reserva);
        }
        return (a.horarios?.hora_inicio || '').localeCompare(b.horarios?.hora_inicio || '');
      });

    const history = reservas
      .filter((r) => r.estado_id === 5 || r.fecha_reserva < todayISO)
      .sort((a, b) => b.fecha_reserva.localeCompare(a.fecha_reserva));

    return {
      featuredReserva: active[0] || null,
      activeReservas: active,
      historyReservas: history,
    };
  }, [reservas, todayISO]);

  const listToRender =
    activeTab === 'ACTIVE'
      ? featuredReserva
        ? activeReservas.slice(1)
        : []
      : historyReservas;

  const userInitials = useMemo(() => {
    const first = user?.nombre?.[0] || 'J';
    const last = user?.apellido?.[0] || '';
    return `${first}${last}`.toUpperCase();
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Cabecera de Perfil del Jugador + Métricas Reales */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0f1c2e] to-emerald-700 text-white font-extrabold text-lg flex items-center justify-center shadow-sm shrink-0">
              {userInitials}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                Perfil del Jugador • {user?.email}
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Hola, {user?.nombre} {user?.apellido}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {featuredReserva
                  ? `Tu próximo partido es en ${featuredReserva.canchas?.nombre} el ${formatDateReadable(featuredReserva.fecha_reserva)}.`
                  : 'No tienes partidos próximos agendados. ¡Reserva tu próxima cancha!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200/70">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900 leading-none">
                  {activeReservas.length}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mt-0.5">
                  Activas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="w-8 h-8 rounded-lg bg-[#0f1c2e] text-white flex items-center justify-center">
                <Trophy className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900 leading-none">
                  {reservas.length}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">
                  Totales
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Mensaje de confirmación / error */}
        {feedback && (
          <div
            role="alert"
            className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-sm font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{feedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Pestañas de navegación + Leyenda */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('ACTIVE')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                activeTab === 'ACTIVE'
                  ? 'bg-[#0f1c2e] text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>Próximas Reservas (con QR)</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] ${
                  activeTab === 'ACTIVE'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {activeReservas.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('HISTORY')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                activeTab === 'HISTORY'
                  ? 'bg-[#0f1c2e] text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>Historial / Pasadas</span>
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-200 text-slate-700">
                {historyReservas.length}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Confirmada
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Pendiente
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Cancelada
            </span>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            Cargando tus reservaciones y pases digitales...
          </div>
        ) : reservas.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <CalendarX2 className="w-12 h-12 text-slate-400 mx-auto" />
            <h2 className="text-lg font-bold text-slate-800">Aún no tienes reservas registradas</h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Explora las canchas sintéticas disponibles y agenda tu próximo partido en segundos.
            </p>
            <div className="pt-2">
              <Link
                to="/client/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-xs transition"
              >
                Explorar canchas disponibles
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Tarjeta Destacada: Próxima Reserva + Panel Lateral del Club */}
            {activeTab === 'ACTIVE' && featuredReserva && (
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Tarjeta Principal con Pase QR Real */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col">
                  <div className="bg-[#0f3d2e] text-white px-5 py-2.5 flex items-center justify-between text-xs font-bold">
                    <span className="inline-flex items-center gap-2 tracking-wide uppercase">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      {featuredReserva.fecha_reserva === todayISO
                        ? 'Partido de hoy • Tu cancha está lista'
                        : 'Próximo partido confirmado'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px]">
                      {featuredReserva.canchas?.techada ? 'Cancha Techada' : 'Iluminación LED'}
                    </span>
                  </div>

                  <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 flex-1">
                    {/* Visual Izquierdo de Cancha */}
                    <div className="md:col-span-4 rounded-xl bg-gradient-to-br from-[#0f5132] via-[#13795b] to-[#10b981] p-4 text-white flex flex-col justify-between relative overflow-hidden min-h-[180px]">
                      <svg
                        viewBox="0 0 200 200"
                        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                        preserveAspectRatio="none"
                      >
                        <rect
                          x="14"
                          y="14"
                          width="172"
                          height="172"
                          fill="none"
                          stroke="white"
                          strokeWidth="2"
                        />
                        <line x1="14" y1="100" x2="186" y2="100" stroke="white" strokeWidth="2" />
                        <circle cx="100" cy="100" r="24" fill="none" stroke="white" strokeWidth="2" />
                      </svg>

                      <div className="relative z-10 space-y-1.5">
                        <span className="inline-block px-2.5 py-1 rounded-md bg-slate-950/60 text-[11px] font-bold">
                          {featuredReserva.canchas?.tipo || 'Fútbol Sintético'}
                        </span>
                        <span className="block w-fit px-2.5 py-0.5 rounded-md bg-emerald-400/25 border border-white/25 text-[10px] font-semibold">
                          Césped FIFA Pro
                        </span>
                      </div>

                      <div className="relative z-10 pt-4">
                        <p className="text-[11px] text-emerald-100">Estado de reserva</p>
                        <div className="mt-1">
                          <StatusBadge
                            statusName={featuredReserva.estados?.nombre || 'CONFIRMADA'}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Detalle Central + Código QR Real */}
                    <div className="md:col-span-8 flex flex-col justify-between space-y-4">
                      <div>
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">
                            Reserva #{featuredReserva.id}
                          </span>
                          <h2 className="text-xl font-extrabold text-slate-900">
                            {featuredReserva.canchas?.nombre}
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {featuredReserva.notas
                              ? `Nota: ${featuredReserva.notas}`
                              : featuredReserva.canchas?.descripcion ||
                                'Complejo Deportivo KanchaGo • Acceso con código digital'}
                          </p>
                        </div>

                        {/* Bloque Fecha, Hora y Valor */}
                        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-extrabold text-sm text-slate-900 shrink-0">
                              {featuredReserva.fecha_reserva.split('-')[2]}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {formatDateReadable(featuredReserva.fecha_reserva)}
                              </p>
                              <p className="text-xs text-slate-500">
                                {featuredReserva.horarios?.etiqueta}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="block text-[10px] uppercase font-bold text-slate-400">
                              Total Cancha
                            </span>
                            <span className="text-base sm:text-lg font-extrabold text-slate-900">
                              {formatCOP(featuredReserva.monto_total)}
                            </span>
                          </div>
                        </div>

                        {/* Caja Pase Digital QR Real */}
                        <div className="mt-3 p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setQrModalReserva(featuredReserva)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-500 transition shrink-0"
                              title="Clic para ampliar código QR escaneable"
                            >
                              <QRCodeCanvas
                                value={getQrPayload(featuredReserva)}
                                size={56}
                                level="M"
                                fgColor="#0f1c2e"
                              />
                            </button>
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Pase de acceso QR
                              </p>
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-extrabold text-slate-900">
                                  {getPassCode(featuredReserva)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyCode(getPassCode(featuredReserva))}
                                  className="text-slate-400 hover:text-emerald-600"
                                  title="Copiar código"
                                >
                                  {copiedCode === getPassCode(featuredReserva) ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                              <p className="text-[11px] text-slate-500">
                                Escaneable en recepción del club
                              </p>
                            </div>
                          </div>

                          <div className="text-right hidden sm:block">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                              <ShieldCheck className="w-4 h-4" />
                              Pase Activo
                            </span>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {featuredReserva.horarios?.hora_inicio?.slice(0, 5)} -{' '}
                              {featuredReserva.horarios?.hora_fin?.slice(0, 5)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Botones de Acción */}
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSharePass(featuredReserva)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-xs font-semibold text-slate-700 transition"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Convocar equipo</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setQrModalReserva(featuredReserva)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-700 transition"
                        >
                          <span>Ampliar QR</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-xs font-semibold text-slate-700 transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Imprimir</span>
                        </button>

                        {(featuredReserva.estado_id === 3 || featuredReserva.estado_id === 4) && (
                          <button
                            type="button"
                            disabled={cancelingId === featuredReserva.id}
                            onClick={() => handleCancel(featuredReserva.id)}
                            className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-bold transition disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>
                              {cancelingId === featuredReserva.id ? 'Cancelando...' : 'Cancelar'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Columna Derecha: Servicios del Club + Recomendaciones */}
                <aside className="lg:col-span-4 flex flex-col gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex-1 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <span>Servicios incluidos en tu reserva</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 font-semibold text-slate-700">
                        ✓ Camerinos OK
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 font-semibold text-slate-700">
                        ✓ Zona Parqueo
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 font-semibold text-slate-700">
                        ✓ Iluminación LED
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 font-semibold text-slate-700">
                        ✓ Hidratación / Bar
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200/70 flex items-start gap-2.5 text-xs text-sky-900">
                      <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                      <p>
                        Llega 15 minutos antes de tu turno con calzado adecuado para césped sintético (guayos turf o tenis).
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                        <CloudSun className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Condición de juego</p>
                        <p className="text-[11px] text-slate-500">
                          {featuredReserva.canchas?.techada
                            ? 'Cancha cubierta • 100% protegida'
                            : 'Cancha abierta • Césped drenado'}
                        </p>
                      </div>
                    </div>
                    <span className="text-lg font-extrabold text-slate-900">OK</span>
                  </div>
                </aside>
              </section>
            )}

            {/* Listado Secundario: Otras Reservas Próximas o Historial */}
            <section className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {activeTab === 'ACTIVE'
                    ? 'Otras Próximas Reservas'
                    : 'Historial de Partidos y Cancelaciones'}
                </h2>
                <span className="text-xs text-slate-500">
                  {listToRender.length}{' '}
                  {listToRender.length === 1 ? 'registro' : 'registros'}
                </span>
              </div>

              {listToRender.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                  {activeTab === 'ACTIVE'
                    ? 'No tienes más reservas próximas adicionales a tu partido destacado.'
                    : 'Aún no tienes reservas pasadas o canceladas en tu historial.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {listToRender.map((res) => {
                    const canCancel =
                      (res.estado_id === 3 || res.estado_id === 4) && res.fecha_reserva >= todayISO;
                    const code = getPassCode(res);

                    return (
                      <article
                        key={res.id}
                        className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-slate-300 transition"
                      >
                        {/* Info Izquierda */}
                        <div className="flex items-start sm:items-center gap-4">
                          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#0f5132] to-emerald-600 text-white flex flex-col items-center justify-center shrink-0 p-2 text-center">
                            <span className="text-[10px] font-bold uppercase opacity-90">
                              {res.canchas?.tipo || 'Fútbol'}
                            </span>
                            <Trophy className="w-5 h-5 mt-1 text-emerald-200" />
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusBadge statusName={res.estados?.nombre || 'CONFIRMADA'} />
                              <span className="text-xs font-semibold text-slate-500">
                                {formatDateReadable(res.fecha_reserva)} • {res.horarios?.etiqueta}
                              </span>
                            </div>

                            <h3 className="text-base font-extrabold text-slate-900">
                              {res.canchas?.nombre}
                            </h3>

                            <p className="text-xs text-slate-500">
                              Total:{' '}
                              <strong className="text-slate-800">{formatCOP(res.monto_total)}</strong>
                              {res.notas ? ` • Nota: ${res.notas}` : ''}
                            </p>
                          </div>
                        </div>

                        {/* Pase QR Real + Acciones Derecha */}
                        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                          <button
                            type="button"
                            onClick={() => setQrModalReserva(res)}
                            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition text-left"
                            title="Ver QR escaneable"
                          >
                            <QRCodeCanvas
                              value={getQrPayload(res)}
                              size={36}
                              level="L"
                              fgColor={res.estado_id === 5 ? '#94a3b8' : '#0f1c2e'}
                            />
                            <div>
                              <span className="block text-[9px] font-bold uppercase text-slate-400">
                                {res.estado_id === 5 ? 'Pase Anulado' : 'Pase Digital'}
                              </span>
                              <span className="text-xs font-extrabold text-slate-900">{code}</span>
                            </div>
                          </button>

                          <div className="flex items-center gap-2">
                            {canCancel ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setQrModalReserva(res)}
                                  className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition"
                                >
                                  Ampliar QR
                                </button>
                                <button
                                  type="button"
                                  disabled={cancelingId === res.id}
                                  onClick={() => handleCancel(res.id)}
                                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-bold transition disabled:opacity-50"
                                >
                                  {cancelingId === res.id ? 'Cancelando...' : 'Cancelar'}
                                </button>
                              </>
                            ) : (
                              <Link
                                to="/client/dashboard"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-bold transition"
                              >
                                <Repeat className="w-3.5 h-3.5" />
                                <span>Reservar de nuevo</span>
                              </Link>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Modal para Ampliar y Descargar Pase QR Real */}
      {qrModalReserva && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setQrModalReserva(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
                Pase Oficial KanchaGo
              </span>
              <button
                type="button"
                onClick={() => setQrModalReserva(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {qrModalReserva.canchas?.nombre}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {formatDateReadable(qrModalReserva.fecha_reserva)} •{' '}
                {qrModalReserva.horarios?.etiqueta}
              </p>
            </div>

            <div
              ref={qrWrapperRef}
              className="mx-auto w-56 h-56 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center p-4 shadow-xs"
            >
              <QRCodeCanvas
                value={getQrPayload(qrModalReserva)}
                size={196} level="M" marginSize={2}
                fgColor="#0f1c2e"
                bgColor="#ffffff"
              />
            </div>

            <div>
              <p className="text-lg font-extrabold tracking-wider text-slate-900">
                {getPassCode(qrModalReserva)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Jugador: {user?.nombre} {user?.apellido} •{' '}
                <strong>{qrModalReserva.estados?.nombre}</strong>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Apunta la cámara de tu teléfono para verificar los datos del pase
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDownloadQrPng(qrModalReserva)}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Guardar PNG</span>
              </button>

              <button
                type="button"
                onClick={() => handleSharePass(qrModalReserva)}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Compartir</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};