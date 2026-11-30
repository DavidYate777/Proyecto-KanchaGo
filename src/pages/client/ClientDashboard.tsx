import React, { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import type { Cancha, Horario } from '../../types/database.types';
import { courtsService } from '../../services/courts.service';
import { schedulesService } from '../../services/schedules.service';
import { reservationsService } from '../../services/reservations.service';
import { CourtCard } from '../../components/CourtCard';
import { ScheduleSlotGrid } from '../../components/ScheduleSlotGrid';
import { ReservationModal } from '../../components/ReservationModal';
import { getTodayISO } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';

export const ClientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [selectedCancha, setSelectedCancha] = useState<Cancha | null>(null);
  const [fecha, setFecha] = useState<string>(getTodayISO());
  const [occupiedIds, setOccupiedIds] = useState<number[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [slotToBook, setSlotToBook] = useState<Horario | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [courtsData, schedulesData] = await Promise.all([
          courtsService.getAll(),
          schedulesService.getActiveSchedules(),
        ]);
        setCanchas(courtsData);
        setHorarios(schedulesData);
        const firstAvailable = courtsData.find((c) => c.estado_id === 1);
        if (firstAvailable) setSelectedCancha(firstAvailable);
      } catch (err) {
        setFeedback({
          type: 'error',
          text: err instanceof Error ? err.message : 'Error cargando catálogo de canchas',
        });
      }
    };
    loadInitial();
  }, []);

  useEffect(() => {
    if (!selectedCancha || !fecha) return;
    const loadAvailability = async () => {
      setLoadingSlots(true);
      try {
        const ids = await reservationsService.getOccupiedScheduleIds(selectedCancha.id, fecha);
        setOccupiedIds(ids);
      } catch (err) {
        setFeedback({
          type: 'error',
          text: err instanceof Error ? err.message : 'Error consultando disponibilidad',
        });
      } finally {
        setLoadingSlots(false);
      }
    };
    loadAvailability();
  }, [selectedCancha, fecha]);

  const handleConfirmBooking = async (notas: string) => {
    if (!user || !selectedCancha || !slotToBook) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      await reservationsService.create({
        usuario_id: user.id,
        cancha_id: selectedCancha.id,
        horario_id: slotToBook.id,
        fecha_reserva: fecha,
        monto_total: selectedCancha.precio_hora,
        notas,
      });

      setFeedback({
        type: 'success',
        text: `¡Reserva confirmada en ${selectedCancha.nombre} para el ${fecha} (${slotToBook.etiqueta})!`,
      });
      setSlotToBook(null);
      const updatedOccupied = await reservationsService.getOccupiedScheduleIds(selectedCancha.id, fecha);
      setOccupiedIds(updatedOccupied);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo completar la reservación',
      });
      setSlotToBook(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Hola, {user?.nombre} — Reserva tu cancha
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Selecciona una cancha disponible, elige la fecha del partido y haz clic en una franja horaria libre.
          </p>
        </div>

        {feedback && (
          <div
            role="alert"
            className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <section aria-labelledby="canchas-heading">
          <h2 id="canchas-heading" className="text-lg font-bold text-slate-800 mb-4">
            1. Elige tu cancha sintética
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {canchas.map((cancha) => (
              <CourtCard
                key={cancha.id}
                cancha={cancha}
                isSelected={selectedCancha?.id === cancha.id}
                onSelect={(c) => {
                  setSelectedCancha(c);
                  setFeedback(null);
                }}
              />
            ))}
          </div>
        </section>

        {selectedCancha && (
          <section
            aria-labelledby="horarios-heading"
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 id="horarios-heading" className="text-lg font-bold text-slate-900">
                  2. Horarios para {selectedCancha.nombre}
                </h2>
                <p className="text-xs text-slate-500">
                  Haz clic sobre un bloque disponible para confirmar tu reserva
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="fecha-reserva" className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>Fecha:</span>
                </label>
                <input
                  id="fecha-reserva"
                  type="date"
                  min={getTodayISO()}
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
            </div>

            <ScheduleSlotGrid
              horarios={horarios}
              occupiedIds={occupiedIds}
              loading={loadingSlots}
              onSelectSlot={(horario) => setSlotToBook(horario)}
            />
          </section>
        )}
      </div>

      {slotToBook && selectedCancha && (
        <ReservationModal
          cancha={selectedCancha}
          horario={slotToBook}
          fecha={fecha}
          submitting={submitting}
          onClose={() => setSlotToBook(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </DashboardLayout>
  );
};
