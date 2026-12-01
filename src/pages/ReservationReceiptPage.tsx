import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { Printer, ArrowLeft, Trophy, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';

export const ReservationReceiptPage: React.FC = () => {
  const [searchParams] = useSearchParams();

  const code = searchParams.get('code') || 'KG-00000';
  const cancha = searchParams.get('cancha') || 'Cancha KanchaGo';
  const tipo = searchParams.get('tipo') || 'Fútbol Sintético';
  const fecha = searchParams.get('fecha') || '—';
  const hora = searchParams.get('hora') || '—';
  const jugador = searchParams.get('jugador') || 'Jugador Registrado';
  const valor = searchParams.get('valor') || '$ 0';
  const notas = searchParams.get('notas') || '';
  const estado = (searchParams.get('estado') || 'CONFIRMADA').toUpperCase();

  const isCanceled = estado === 'CANCELADA';
  const currentUrl = window.location.href;

  return (
    <div className="min-h-screen bg-slate-200/80 py-8 px-4 print:bg-white print:p-0">
      <div className="max-w-2xl mx-auto mb-4 flex items-center justify-between gap-3 print:hidden">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white px-3.5 py-2 rounded-xl border border-slate-300 shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a KanchaGo</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f1c2e] hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition cursor-pointer"
        >
          <Printer className="w-4 h-4 text-emerald-400" />
          <span>Descargar / Guardar PDF</span>
        </button>
      </div>

      <article className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-300 overflow-hidden print:shadow-none print:border-none print:rounded-none">
        <div className="bg-[#0f1c2e] text-white px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight block leading-none">
                Kancha<span className="text-emerald-400">Go</span>
              </span>
              <span className="text-[11px] text-slate-300">
                Comprobante Oficial de Reservación
              </span>
            </div>
          </div>

          <div className="sm:text-right">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Código de Pase
            </span>
            <span className="text-lg font-extrabold text-emerald-400 tracking-wider">
              #{code}
            </span>
          </div>
        </div>

        <div
          className={`px-8 py-4 border-b flex items-center justify-between ${
            isCanceled
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {isCanceled ? (
              <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            )}
            <div>
              <p className="text-sm font-extrabold uppercase tracking-wide">
                Estado: {estado}
              </p>
              <p className="text-xs opacity-80">
                {isCanceled
                  ? 'Este pase fue anulado y no habilita el ingreso a la cancha.'
                  : 'Pase válido para presentar en la recepción del complejo deportivo.'}
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase border ${
              isCanceled
                ? 'bg-rose-100 border-rose-300 text-rose-800'
                : 'bg-emerald-100 border-emerald-300 text-emerald-800'
            }`}
          >
            {estado}
          </span>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Titular de la Reserva
                </span>
                <p className="text-base font-extrabold text-slate-900">{jugador}</p>
              </div>

              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Escenario Deportivo
                </span>
                <p className="text-base font-extrabold text-slate-900">{cancha}</p>
                <p className="text-xs font-semibold text-emerald-700">{tipo}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Fecha del Partido
                </span>
                <p className="text-base font-extrabold text-slate-900">{fecha}</p>
              </div>

              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Franja Horaria
                </span>
                <p className="text-base font-extrabold text-slate-900">{hora}</p>
              </div>
            </div>
          </div>

          {notas && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              <strong className="uppercase text-[10px] tracking-wider text-slate-500 block mb-0.5">
                Observaciones registradas:
              </strong>
              {notas}
            </div>
          )}

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="w-full sm:w-auto space-y-1">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Valor Total del Turno
              </span>
              <p className="text-3xl font-extrabold text-slate-900">{valor}</p>
              <p className="text-xs text-slate-500">
                {isCanceled ? 'Reserva cancelada por el usuario' : 'Tarifa estándar por hora'}
              </p>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
              <QRCodeCanvas
                value={currentUrl}
                size={84}
                level="M"
                marginSize={1}
                fgColor="#0f1c2e"
              />
              <div className="text-left max-w-[140px]">
                <p className="text-[10px] font-extrabold uppercase text-slate-700">
                  Validación Digital
                </p>
                <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                  Escanea este código para verificar este comprobante en línea.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Documento generado electrónicamente por KanchaGo
            </span>
            <span>#{code}</span>
          </div>
        </div>
      </article>
    </div>
  );
};
