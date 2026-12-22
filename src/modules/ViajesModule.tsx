import { Edit3, Plane } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TripApplicationsTab } from '../components/trips/TripApplicationsTab';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';
import { formatNumber } from '../constants';
import { useApp } from '../store/AppContext';
import { TripGoal } from '../types';

export function ViajesModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [activeTab, setActiveTab] = useState<'avance' | 'postulaciones'>('avance');
  const [destinoFilter, setDestinoFilter] = useState('Todos');
  const [editGoal, setEditGoal] = useState<TripGoal | null>(null);
  const [newMeta, setNewMeta] = useState(2400);

  const destinos = useMemo(
    () => ['Todos', ...Array.from(new Set(state.trips.map((t) => t.destino)))],
    [state.trips]
  );

  const filtered = useMemo(
    () => state.trips.filter((t) => destinoFilter === 'Todos' || t.destino === destinoFilter),
    [state.trips, destinoFilter]
  );

  const resumenPorDestino = useMemo(() => {
    const map = new Map<string, { meta: number; compras: number; clasificados: number; total: number }>();
    state.trips.forEach((t) => {
      const curr = map.get(t.destino) ?? { meta: 0, compras: 0, clasificados: 0, total: 0 };
      curr.meta += t.metaAnual;
      curr.compras += t.compras;
      curr.total += 1;
      if (t.compras >= t.metaAnual) curr.clasificados += 1;
      map.set(t.destino, curr);
    });
    return Array.from(map.entries()).map(([destino, vals]) => ({
      destino,
      ...vals,
      avance: Math.round((vals.compras / Math.max(1, vals.meta)) * 100),
    }));
  }, [state.trips]);

  const openEdit = (t: TripGoal) => {
    if (!guardWrite('editar la meta de viaje')) return;
    setEditGoal(t);
    setNewMeta(t.metaAnual);
  };

  const saveMeta = () => {
    if (!editGoal) return;
    const val = Math.max(100, Number(newMeta) || editGoal.metaAnual);
    updateState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => {
        if (t.id !== editGoal.id) return t;
        const estado: TripGoal['estado'] =
          t.compras >= val ? 'Clasificado' : t.compras >= val * 0.9 ? 'En camino' : 'Pendiente';
        return { ...t, metaAnual: val, estado };
      }),
    }));
    addAudit(
      'Viajes',
      'Edición meta anual',
      `${editGoal.negocioNombre} (${editGoal.destino}): nueva meta ${formatNumber(val)} unidades.`
    );
    showToast('exito', 'Meta anual actualizada', `${editGoal.negocioNombre}: ${formatNumber(val)} u.`);
    setEditGoal(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Viajes e incentivos anuales"
        meta="Programa de puntos · Vigencia 2026"
        description="Seguimiento de meta anual, compras acumuladas, sobrecumplimiento, postulaciones y cupos por destino."
      />

      <div className="inline-flex p-1 rounded-[10px] bg-white border border-[#C7C9C8]/70 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('avance')}
          className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-bold transition-colors cursor-pointer ${
            activeTab === 'avance' ? 'bg-black text-white' : 'text-[#55585E] hover:text-black'
          }`}
        >
          Avance por cliente ({state.trips.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('postulaciones')}
          className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-bold transition-colors cursor-pointer ${
            activeTab === 'postulaciones' ? 'bg-black text-white' : 'text-[#55585E] hover:text-black'
          }`}
        >
          Postulaciones ({state.tripApplications.length})
        </button>
      </div>

      {activeTab === 'postulaciones' ? (
        <TripApplicationsTab />
      ) : (
        <>

      {/* Resumen por destino */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {resumenPorDestino.map((d) => (
          <div key={d.destino} className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-[22px] font-bold text-black leading-tight">
                {d.destino}
              </h3>
              <Plane className="w-5 h-5 text-[#E30613] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="text-[13px] text-[#55585E] mt-1 tabular-nums">
              {d.clasificados} de {d.total} clientes clasificados
            </p>
            <div className="mt-4">
              <div className="flex justify-between text-[12px] font-semibold mb-1 tabular-nums">
                <span className="text-[#55585E]">
                  {formatNumber(d.compras)} / {formatNumber(d.meta)} u
                </span>
                <span className="text-black">{d.avance} %</span>
              </div>
              <div className="h-3 rounded-full bg-[#F4F5F7] overflow-hidden">
                <div
                  className={`h-full rounded-full ${d.avance >= 100 ? 'bg-[#15803D]' : 'bg-[#FDB71A]'}`}
                  style={{ width: `${Math.min(100, d.avance)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filtro */}
      <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#C7C9C8]/60 flex flex-wrap items-center gap-2">
          {destinos.map((dest) => (
            <button
              key={dest}
              type="button"
              onClick={() => setDestinoFilter(dest)}
              className={`min-h-[40px] px-3.5 rounded-[8px] text-[13px] font-semibold transition-colors cursor-pointer ${
                destinoFilter === dest
                  ? 'bg-black text-white'
                  : 'bg-[#F4F5F7] text-black hover:bg-[#C7C9C8]/50'
              }`}
            >
              {dest}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Destino</th>
                <th className="px-4 py-3 text-right">Meta anual</th>
                <th className="px-4 py-3 text-right">Compras</th>
                <th className="px-4 py-3 text-right">Sobrecumpl.</th>
                <th className="px-4 py-3">Avance</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50 text-[14px]">
              {filtered.map((t) => {
                const pct = Math.round((t.compras / Math.max(1, t.metaAnual)) * 100);
                const over = t.compras - t.metaAnual;
                return (
                  <tr key={t.id} className="hover:bg-[#F4F5F7]/60">
                    <td className="px-4 py-3 font-semibold text-black whitespace-nowrap">
                      {t.negocioNombre}
                    </td>
                    <td className="px-4 py-3 text-[#55585E] whitespace-nowrap">{t.destino}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatNumber(t.metaAnual)}</td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">{formatNumber(t.compras)}</td>
                    <td
                      className={`px-4 py-3 text-right font-bold tabular-nums whitespace-nowrap ${
                        over >= 0 ? 'text-[#15803D]' : 'text-[#55585E]'
                      }`}
                    >
                      {over >= 0 ? `+${formatNumber(over)} u` : `${formatNumber(over)} u`}
                    </td>
                    <td className="px-4 py-3 min-w-[140px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-[#F4F5F7] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pct >= 100 ? 'bg-[#15803D]' : 'bg-[#FDB71A]'}`}
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                        <span className="text-[12px] font-bold tabular-nums w-10 text-right">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusLabel label={t.estado} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(t)}
                        className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Meta</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      <Modal
        open={Boolean(editGoal)}
        onClose={() => setEditGoal(null)}
        title="Editar meta anual por cliente"
        subtitle={editGoal ? `${editGoal.negocioNombre} · ${editGoal.destino}` : ''}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditGoal(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={saveMeta}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Actualizar meta
            </button>
          </>
        }
      >
        <label className="block text-[13px] font-semibold text-black mb-1">
          Nueva meta anual (unidades)
        </label>
        <input
          type="number"
          min={100}
          value={newMeta}
          onChange={(e) => setNewMeta(Number(e.target.value))}
          className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
        />
      </Modal>
    </div>
  );
}
