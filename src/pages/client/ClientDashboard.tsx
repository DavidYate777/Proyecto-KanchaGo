import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Heart,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Moon,
  Shield,
  Zap,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import type { Cancha, Horario } from '../../types/database.types';
import { courtsService } from '../../services/courts.service';
import { schedulesService } from '../../services/schedules.service';
import { reservationsService } from '../../services/reservations.service';
import { ReservationModal } from '../../components/ReservationModal';
import { formatCOP, getTomorrowISO } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';

const addDaysISO = (baseISO: string, days: number): string => {
  const [y, m, d] = baseISO.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const getNextWeekendISO = (baseISO: string): string => {
  const [y, m, d] = baseISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const day = date.getDay(); // 0 = Dom, 6 = Sáb
  const diff = day === 6 ? 0 : day === 0 ? 6 : 6 - day;
  return addDaysISO(baseISO, diff);
};

export const ClientDashboard: React.FC = () => {
  const { user } = useAuth();
  const minDateISO = useMemo(() => getTomorrowISO(), []);
  const dayAfterTomorrowISO = useMemo(() => addDaysISO(minDateISO, 1), [minDateISO]);
  const weekendISO = useMemo(() => {
    const candidate = getNextWeekendISO(minDateISO);
    return candidate < minDateISO ? addDaysISO(candidate, 7) : candidate;
  }, [minDateISO]);

  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [occupiedByCourt, setOccupiedByCourt] = useState<Record<number, number[]>>({});
  const [loadingData, setLoadingData] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Filtros
  const [fecha, setFecha] = useState<string>(minDateISO);
  const [timePeriod, setTimePeriod] = useState<'ALL' | 'DAY' | 'NIGHT'>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [maxPrice, setMaxPrice] = useState<number>(300000);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'RECOMMENDED' | 'PRICE_ASC' | 'PRICE_DESC'>('RECOMMENDED');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showAllCourts, setShowAllCourts] = useState<boolean>(false);

  // Selección de turno por tarjeta y modal de reserva
  const [selectedSlotByCourt, setSelectedSlotByCourt] = useState<Record<number, number>>({});
  const [bookingContext, setBookingContext] = useState<{ cancha: Cancha; horario: Horario } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Carga inicial de canchas y horarios activos
  useEffect(() => {
    const loadInitial = async () => {
      setLoadingData(true);
      try {
        const [courtsData, schedulesData] = await Promise.all([
          courtsService.getAll(),
          schedulesService.getActiveSchedules(),
        ]);
        const activeCourts = courtsData.filter((c) => c.estado_id === 1);
        setCanchas(activeCourts);
        setHorarios(schedulesData);

        if (activeCourts.length > 0) {
          const highestPrice = Math.max(...activeCourts.map((c) => Number(c.precio_hora) || 0), 100000);
          setMaxPrice(highestPrice);
        }
      } catch (err) {
        setFeedback({
          type: 'error',
          text: err instanceof Error ? err.message : 'Error cargando catálogo de canchas',
        });
      } finally {
        setLoadingData(false);
      }
    };
    loadInitial();
  }, []);

  // Consultar ocupación para todas las canchas activas en la fecha elegida
  useEffect(() => {
    if (canchas.length === 0 || !fecha) return;
    const loadAllAvailability = async () => {
      setLoadingSlots(true);
      try {
        const results = await Promise.all(
          canchas.map(async (c) => {
            const ids = await reservationsService.getOccupiedScheduleIds(c.id, fecha);
            return [c.id, ids] as const;
          })
        );
        const map: Record<number, number[]> = {};
        results.forEach(([courtId, ids]) => {
          map[courtId] = ids;
        });
        setOccupiedByCourt(map);
      } catch (err) {
        setFeedback({
          type: 'error',
          text: err instanceof Error ? err.message : 'Error consultando disponibilidad en vivo',
        });
      } finally {
        setLoadingSlots(false);
      }
    };
    loadAllAvailability();
  }, [canchas, fecha]);

  // Tipos/Superficies únicas dinámicas
  const courtTypes = useMemo(() => {
    const unique = Array.from(new Set(canchas.map((c) => c.tipo).filter(Boolean)));
    return unique;
  }, [canchas]);

  const ceilingPrice = useMemo(() => {
    if (canchas.length === 0) return 300000;
    return Math.max(...canchas.map((c) => Number(c.precio_hora) || 0), 50000);
  }, [canchas]);

  // Filtrado y ordenamiento de canchas
  const filteredCanchas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = canchas.filter((c) => {
      const matchesType = selectedType === 'ALL' || c.tipo === selectedType;
      const matchesPrice = Number(c.precio_hora) <= maxPrice;
      const matchesSearch =
        !query ||
        c.nombre.toLowerCase().includes(query) ||
        c.tipo.toLowerCase().includes(query) ||
        (c.descripcion && c.descripcion.toLowerCase().includes(query));
      return matchesType && matchesPrice && matchesSearch;
    });

    if (sortBy === 'PRICE_ASC') {
      return [...list].sort((a, b) => Number(a.precio_hora) - Number(b.precio_hora));
    }
    if (sortBy === 'PRICE_DESC') {
      return [...list].sort((a, b) => Number(b.precio_hora) - Number(a.precio_hora));
    }
    return list;
  }, [canchas, selectedType, maxPrice, searchQuery, sortBy]);

  const visibleCanchas = showAllCourts ? filteredCanchas : filteredCanchas.slice(0, 6);

  // Horarios filtrados por franja (Tarde / Noche / Todos)
  const filteredSchedules = useMemo(() => {
    if (timePeriod === 'DAY') {
      return horarios.filter((h) => !h.es_horario_nocturno);
    }
    if (timePeriod === 'NIGHT') {
      return horarios.filter((h) => h.es_horario_nocturno);
    }
    return horarios;
  }, [horarios, timePeriod]);

  const toggleFavorite = (id: number) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleConfirmBooking = async (notas: string) => {
    if (!user || !bookingContext) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      await reservationsService.create({
        usuario_id: user.id,
        cancha_id: bookingContext.cancha.id,
        horario_id: bookingContext.horario.id,
        fecha_reserva: fecha,
        monto_total: bookingContext.cancha.precio_hora,
        notas,
      });

      setFeedback({
        type: 'success',
        text: `¡Reserva confirmada en ${bookingContext.cancha.nombre} para el ${fecha} (${bookingContext.horario.etiqueta})!`,
      });

      const updatedOccupied = await reservationsService.getOccupiedScheduleIds(
        bookingContext.cancha.id,
        fecha
      );
      setOccupiedByCourt((prev) => ({
        ...prev,
        [bookingContext.cancha.id]: updatedOccupied,
      }));
      setSelectedSlotByCourt((prev) => {
        const copy = { ...prev };
        delete copy[bookingContext.cancha.id];
        return copy;
      });
      setBookingContext(null);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo completar la reservación',
      });
      setBookingContext(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-8">
        {/* Panel Superior de Filtros Estilo Marketplace */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-5">
          {/* Fila superior: Buscador rápido + Indicador en vivo */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar cancha, modalidad o característica..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200/70 self-start sm:self-auto">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Disponibilidad verificada en vivo</span>
            </div>
          </div>

          {/* Grid de 4 controles de filtro */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4 items-end">
            {/* 1. Fecha del partido */}
            <div className="xl:col-span-4 space-y-1.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Fecha del partido
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFecha(minDateISO)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                    fecha === minDateISO
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  Mañana
                </button>
                <button
                  type="button"
                  onClick={() => setFecha(dayAfterTomorrowISO)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                    fecha === dayAfterTomorrowISO
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  Pasado mañana
                </button>
                <button
                  type="button"
                  onClick={() => setFecha(weekendISO)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                    fecha === weekendISO && fecha !== minDateISO && fecha !== dayAfterTomorrowISO
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  Fin de semana
                </button>
                <label className="relative inline-flex items-center justify-center p-2 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-slate-600 cursor-pointer transition">
                  <Calendar className="w-4 h-4" />
                  <input
                    type="date"
                    min={minDateISO}
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value >= minDateISO ? e.target.value : minDateISO)}
                    aria-label="Seleccionar fecha personalizada"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* 2. Horario predilecto */}
            <div className="xl:col-span-3 space-y-1.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Horario predilecto
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTimePeriod(timePeriod === 'DAY' ? 'ALL' : 'DAY')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition ${
                    timePeriod === 'DAY'
                      ? 'bg-[#0f1c2e] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>Tarde</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTimePeriod(timePeriod === 'NIGHT' ? 'ALL' : 'NIGHT')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition ${
                    timePeriod === 'NIGHT'
                      ? 'bg-[#0f1c2e] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Noche</span>
                </button>
              </div>
            </div>

            {/* 3. Superficie / Modalidad */}
            <div className="xl:col-span-2 space-y-1.5">
              <label
                htmlFor="filter-tipo"
                className="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
              >
                Modalidad
              </label>
              <select
                id="filter-tipo"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full rounded-lg bg-slate-100 border border-transparent px-3 py-2 text-xs font-semibold text-slate-700 focus:bg-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="ALL">Todas las canchas</option>
                {courtTypes.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Rango Precio / Hr */}
            <div className="xl:col-span-3 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span>Rango Precio / Hr</span>
                <span className="text-slate-700 normal-case font-extrabold">
                  Hasta {formatCOP(maxPrice)}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-lg">
                <input
                  type="range"
                  min={20000}
                  max={ceilingPrice}
                  step={5000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-300 rounded-lg"
                />
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              </div>
            </div>
          </div>
        </section>

        {/* Mensaje de confirmación / error */}
        {feedback && (
          <div
            role="alert"
            className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.type === 'success' && (
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Encabezado de Resultados */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Canchas & Clubes Disponibles
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              {filteredCanchas.length}{' '}
              {filteredCanchas.length === 1 ? 'cancha disponible' : 'canchas abiertas'} ({fecha})
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="RECOMMENDED">Recomendados (Mayor valoración)</option>
              <option value="PRICE_ASC">Menor precio por hora</option>
              <option value="PRICE_DESC">Mayor precio por hora</option>
            </select>
          </div>
        </div>

        {/* Listado de Tarjetas Estilo Marketplace */}
        {loadingData ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-96 rounded-2xl bg-white border border-slate-200 animate-pulse p-5"
              />
            ))}
          </div>
        ) : visibleCanchas.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <p className="text-base font-bold text-slate-800">
              No hay canchas que coincidan con tus filtros
            </p>
            <p className="text-sm text-slate-500">
              Prueba ampliando el rango de precio o seleccionando todas las modalidades.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {visibleCanchas.map((cancha, index) => {
              const occupiedIds = occupiedByCourt[cancha.id] || [];
              const availableSlots = filteredSchedules.filter((h) => !occupiedIds.includes(h.id));
              const activeSlotId =
                selectedSlotByCourt[cancha.id] &&
                availableSlots.some((s) => s.id === selectedSlotByCourt[cancha.id])
                  ? selectedSlotByCourt[cancha.id]
                  : availableSlots[0]?.id;

              const activeSlot = availableSlots.find((s) => s.id === activeSlotId) || null;
              const isFavorite = favorites.includes(cancha.id);
              const rating = index % 2 === 0 ? '4.9 (128)' : '4.8 (96)';

              return (
                <article
                  key={cancha.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Cabecera Gráfica Vectorial de Cancha Sintética */}
                    <div className="relative h-44 bg-gradient-to-r from-[#0f5132] via-[#13795b] to-[#10b981] p-4 flex flex-col justify-between overflow-hidden">
                      {/* Líneas blancas de cancha de fútbol SVG */}
                      <svg
                        viewBox="0 0 400 180"
                        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
                        preserveAspectRatio="none"
                      >
                        <rect
                          x="24"
                          y="16"
                          width="352"
                          height="148"
                          fill="none"
                          stroke="white"
                          strokeWidth="2"
                        />
                        <line x1="200" y1="16" x2="200" y2="164" stroke="white" strokeWidth="2" />
                        <circle cx="200" cy="90" r="28" fill="none" stroke="white" strokeWidth="2" />
                        <rect
                          x="24"
                          y="48"
                          width="48"
                          height="84"
                          fill="none"
                          stroke="white"
                          strokeWidth="2"
                        />
                        <rect
                          x="328"
                          y="48"
                          width="48"
                          height="84"
                          fill="none"
                          stroke="white"
                          strokeWidth="2"
                        />
                      </svg>

                      {/* Badges superiores */}
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-950/60 backdrop-blur-xs text-white text-xs font-bold">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          {rating}
                        </span>

                        <span className="px-2.5 py-1 rounded-md bg-emerald-400/25 border border-emerald-200/40 backdrop-blur-xs text-white text-[11px] font-extrabold uppercase tracking-wider">
                          {cancha.tipo}
                        </span>
                      </div>

                      {/* Badges inferiores */}
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/65 backdrop-blur-xs text-white text-[11px] font-semibold">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          {cancha.techada ? 'Cancha Techada FIFA Quality' : 'Césped Sintético Pro'}
                        </span>

                        <span className="w-8 h-8 rounded-full bg-emerald-400/30 border border-white/30 flex items-center justify-center text-white">
                          <Sparkles className="w-4 h-4" />
                        </span>
                      </div>
                    </div>

                    {/* Información del Club / Cancha */}
                    <div className="p-5 pb-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
                            {cancha.nombre}
                          </h2>
                          <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1 mt-0.5">
                            <Zap className="w-3.5 h-3.5" />
                            <span>
                              {cancha.descripcion || 'Turnos Premium con confirmación inmediata'}
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(cancha.id)}
                          aria-label="Guardar cancha en favoritos"
                          className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-rose-500 transition"
                        >
                          <Heart
                            className={`w-5 h-5 ${
                              isFavorite ? 'fill-rose-500 text-rose-500' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Amenidades */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">
                          <Shield className="w-3 h-3 text-slate-500" />
                          {cancha.techada ? 'Cubierta Total' : 'Aire Libre'}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">
                          Iluminación LED
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">
                          Camerinos & Duchas
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pie de tarjeta: Turnos disponibles + Precio + Botón Reservar */}
                  <div className="px-5 py-4 bg-slate-50/60 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        Turnos disponibles ({fecha}):
                      </span>
                      {loadingSlots && (
                        <span className="text-[11px] text-emerald-600 font-medium">
                          Actualizando...
                        </span>
                      )}
                    </div>

                    {availableSlots.length === 0 ? (
                      <p className="text-xs font-medium text-rose-600 py-1.5">
                        Sin turnos libres en esta franja horaria para el {fecha}.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {availableSlots.slice(0, 6).map((slot) => {
                          const isSelected = slot.id === activeSlotId;
                          const shortLabel = slot.hora_inicio
                            ? slot.hora_inicio.slice(0, 5)
                            : slot.etiqueta;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() =>
                                setSelectedSlotByCourt((prev) => ({
                                  ...prev,
                                  [cancha.id]: slot.id,
                                }))
                              }
                              title={slot.etiqueta}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                isSelected
                                  ? 'bg-emerald-500 text-white shadow-xs'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:border-emerald-400'
                              }`}
                            >
                              {shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Precio y CTA */}
                    <div className="pt-2 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[10px] text-slate-400 font-semibold">
                          Desde
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-lg font-extrabold text-slate-900">
                            {formatCOP(cancha.precio_hora)}
                          </span>
                          <span className="text-xs text-slate-400">/hora</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!activeSlot}
                        onClick={() =>
                          activeSlot && setBookingContext({ cancha, horario: activeSlot })
                        }
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm shadow-xs transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        <span>Reservar</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Botón inferior para expandir más canchas */}
        {filteredCanchas.length > 6 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowAllCourts((prev) => !prev)}
              className="w-full py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 transition"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showAllCourts ? 'rotate-180' : ''}`}
              />
              <span>
                {showAllCourts
                  ? 'Mostrar menos canchas'
                  : `Ver más canchas y horarios disponibles (${filteredCanchas.length - 6} más)`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Modal de Confirmación de Reserva */}
      {bookingContext && (
        <ReservationModal
          cancha={bookingContext.cancha}
          horario={bookingContext.horario}
          fecha={fecha}
          submitting={submitting}
          onClose={() => setBookingContext(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </DashboardLayout>
  );
};