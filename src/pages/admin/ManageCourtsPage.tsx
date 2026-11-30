import React, { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import type { Cancha } from '../../types/database.types';
import { courtsService } from '../../services/courts.service';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCOP } from '../../utils/formatters';

export const ManageCourtsPage: React.FC = () => {
  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState('Fútbol 5');
  const [precioHora, setPrecioHora] = useState('85000');
  const [techada, setTechada] = useState(true);
  const [descripcion, setDescripcion] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCanchas = async () => {
    const data = await courtsService.getAll();
    setCanchas(data);
  };

  useEffect(() => {
    loadCanchas();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await courtsService.create({
        nombre,
        tipo,
        precio_hora: Number(precioHora),
        techada,
        descripcion,
        estado_id: 1,
      });
      setNombre('');
      setDescripcion('');
      await loadCanchas();
    } finally {
      setSaving(false);
    }
  };

  const toggleMaintenance = async (cancha: Cancha) => {
    const nextStatus = cancha.estado_id === 1 ? 2 : 1;
    await courtsService.update(cancha.id, { estado_id: nextStatus });
    await loadCanchas();
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Gestión de Canchas Sintéticas</h1>
          <p className="text-sm text-slate-600 mt-1">
            Registra nuevas canchas o cambia su estado entre Disponible y Mantenimiento.
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
        >
          <div className="lg:col-span-2">
            <label htmlFor="cancha-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre de la cancha
            </label>
            <input
              id="cancha-nombre"
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Cancha 5 - Old Trafford"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cancha-tipo" className="block text-xs font-semibold text-slate-700 mb-1">
              Modalidad
            </label>
            <select
              id="cancha-tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="Fútbol 5">Fútbol 5</option>
              <option value="Fútbol 7">Fútbol 7</option>
              <option value="Fútbol 8">Fútbol 8</option>
              <option value="Fútbol 11">Fútbol 11</option>
            </select>
          </div>

          <div>
            <label htmlFor="cancha-precio" className="block text-xs font-semibold text-slate-700 mb-1">
              Precio / Hora (COP)
            </label>
            <input
              id="cancha-precio"
              type="number"
              min={10000}
              step={5000}
              required
              value={precioHora}
              onChange={(e) => setPrecioHora(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2 rounded-lg transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{saving ? 'Guardando...' : 'Agregar'}</span>
          </button>

          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="cancha-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Descripción breve
            </label>
            <input
              id="cancha-desc"
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Características de grama, iluminación o gradería..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 pb-2 cursor-pointer">
            <input
              type="checkbox"
              checked={techada}
              onChange={(e) => setTechada(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>Cancha techada</span>
          </label>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-slate-700 font-semibold">
              <tr>
                <th className="px-4 py-3.5 text-left">Cancha</th>
                <th className="px-4 py-3.5 text-left">Tipo</th>
                <th className="px-4 py-3.5 text-left">Cubierta</th>
                <th className="px-4 py-3.5 text-left">Tarifa Hora</th>
                <th className="px-4 py-3.5 text-left">Estado</th>
                <th className="px-4 py-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {canchas.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3.5 font-bold text-slate-900">{c.nombre}</td>
                  <td className="px-4 py-3.5 text-slate-700">{c.tipo}</td>
                  <td className="px-4 py-3.5 text-slate-700">{c.techada ? 'Techada' : 'Descubierta'}</td>
                  <td className="px-4 py-3.5 font-bold text-emerald-700">{formatCOP(c.precio_hora)}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge statusName={c.estados?.nombre || (c.estado_id === 1 ? 'DISPONIBLE' : 'MANTENIMIENTO')} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleMaintenance(c)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
                    >
                      {c.estado_id === 1 ? 'Pasar a Mantenimiento' : 'Habilitar Cancha'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};
