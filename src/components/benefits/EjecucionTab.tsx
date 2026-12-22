import { Ban, MapPin, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  canEditBenefitsRole,
  getClientBalance,
  getLocalTotals,
} from '../../domain/benefitsRules';
import { useApp } from '../../store/AppContext';
import {
  CATEGORIA_LABELS,
  type BenefitsBackofficeState,
  type Categoria,
  type Ejecucion,
} from '../../types/benefitsContract';
import { AnularEjecucionModal } from './AnularEjecucionModal';
import { EjecucionFormModal } from './EjecucionFormModal';

interface EjecucionTabProps {
  data: BenefitsBackofficeState;
  onAddExecution: (payload: Omit<Ejecucion, 'id' | 'estado' | 'registradoPor'>, override?: string) => void;
  onAnnulExecution: (id: string, motivo: string) => void;
}

export function EjecucionTab({ data, onAddExecution, onAnnulExecution }: EjecucionTabProps) {
  const { role } = useApp();
  const canEdit = canEditBenefitsRole(role);
  const [periodoId, setPeriodoId] = useState(data.periodos[0].id);
  const [clienteId, setClienteId] = useState(data.clientes[0].id);
  const [viewMode, setViewMode] = useState<'lista' | 'locales'>('lista');
  const [createOpen, setCreateOpen] = useState(false);
  const [annulling, setAnnulling] = useState<Ejecucion | null>(null);

  const periodo = data.periodos.find((p) => p.id === periodoId) ?? data.periodos[0];
  const plan = data.planes.find((p) => p.clienteId === clienteId);
  const locales = useMemo(() => data.locales.filter((l) => l.clienteId === clienteId), [data.locales, clienteId]);
  const balance = useMemo(() => getClientBalance(plan, data.ejecuciones, periodo.id), [plan, data.ejecuciones, periodo.id]);
  const list = useMemo(
    () => data.ejecuciones.filter((e) => e.clienteId === clienteId && e.periodoId === periodo.id),
    [data.ejecuciones, clienteId, periodo.id]
  );
  const localTotals = useMemo(
    () => getLocalTotals(data.ejecuciones, data.locales, clienteId, periodo.id),
    [data.ejecuciones, data.locales, clienteId, periodo.id]
  );

  const pct = Math.min(100, Math.round((balance.ejecutado / Math.max(1, balance.asignado)) * 100));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-[12px] border border-[#C7C9C8] bg-white p-4">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#55585E]">Periodo</label>
            <select value={periodoId} onChange={(e) => setPeriodoId(e.target.value)} className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px] font-semibold">
              {data.periodos.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre} ({p.estado})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#55585E]">Cliente</label>
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px] font-semibold">
              {data.clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre} ({c.perfil})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-[8px] border border-[#C7C9C8] p-1">
            {(['lista', 'locales'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setViewMode(m)} className={`min-h-[36px] rounded-[6px] px-3 text-[13px] font-semibold cursor-pointer ${viewMode === m ? 'bg-black text-white' : 'text-black'}`}>
                {m === 'lista' ? 'Ejecuciones' : 'Vista por local'}
              </button>
            ))}
          </div>
          {canEdit && (
            <button
              type="button"
              disabled={periodo.estado === 'cerrado'}
              onClick={() => setCreateOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#E30613] px-4 text-[14px] font-semibold text-white hover:bg-[#BC0510] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>Registrar ejecución</span>
            </button>
          )}
        </div>
      </div>

      <div className="rounded-[12px] border border-[#C7C9C8] bg-white p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div><p className="text-[12px] text-[#55585E]">Asignado mensual</p><p className="font-display text-[30px] font-extrabold text-black tabular-nums">USD {balance.asignado.toLocaleString('es-EC')}</p></div>
          <div><p className="text-[12px] text-[#55585E]">Ejecutado ({pct}%)</p><p className="font-display text-[30px] font-extrabold text-[#E30613] tabular-nums">USD {balance.ejecutado.toLocaleString('es-EC')}</p></div>
          <div><p className="text-[12px] text-[#55585E]">Saldo disponible</p><p className={`font-display text-[30px] font-extrabold tabular-nums ${balance.saldo <= 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'}`}>USD {balance.saldo.toLocaleString('es-EC')}</p></div>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#F4F5F7]">
          <div className="h-full rounded-full bg-[#E30613]" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {viewMode === 'locales' ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {localTotals.map(({ local, total, count, byCategory }) => (
            <div key={local.id} className="rounded-[12px] border border-[#C7C9C8] bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#E30613]" strokeWidth={1.75} />
                  <div>
                    <p className="font-bold text-black">{local.nombre}</p>
                    <p className="text-[12px] text-[#55585E]">{local.ciudad} · {count} acciones</p>
                  </div>
                </div>
                <p className="font-display text-[22px] font-extrabold text-black tabular-nums">USD {total.toLocaleString('es-EC')}</p>
              </div>
              <div className="mt-3 space-y-1 border-t border-[#C7C9C8]/60 pt-2.5 text-[12px]">
                {(Object.entries(byCategory) as [Categoria, number][]).map(([cat, amount]) => (
                  <p key={cat} className="flex justify-between text-[#55585E]">
                    <span>{CATEGORIA_LABELS[cat]}</span>
                    <span className="font-semibold text-black tabular-nums">USD {amount}</span>
                  </p>
                ))}
                {count === 0 && <p className="text-[#55585E]">Sin ejecuciones en este periodo.</p>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-[#C7C9C8] bg-white">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-[#C7C9C8] bg-[#F4F5F7] text-[#55585E]">
              <tr>
                <th className="px-4 py-3 font-semibold">Fecha</th>
                <th className="px-4 py-3 font-semibold">Local</th>
                <th className="px-4 py-3 font-semibold">Categoría / Descripción</th>
                <th className="px-4 py-3 font-semibold">Evidencia</th>
                <th className="px-4 py-3 font-semibold">Monto</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 text-right font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/60">
              {list.map((ej) => {
                const loc = data.locales.find((l) => l.id === ej.localId);
                return (
                  <tr key={ej.id} className={ej.estado === 'anulada' ? 'bg-[#F4F5F7] opacity-65' : ''}>
                    <td className="px-4 py-3 tabular-nums">{ej.fecha}</td>
                    <td className="px-4 py-3 font-medium text-black">{loc?.nombre ?? ej.localId}</td>
                    <td className="px-4 py-3">
                      <p className="text-[11px] font-bold text-[#E30613]">{CATEGORIA_LABELS[ej.categoria]}</p>
                      <p className="text-black">{ej.descripcion}</p>
                    </td>
                    <td className="px-4 py-3 text-[#55585E]">{ej.evidencia?.nombre ?? 'Sin archivo'}</td>
                    <td className="px-4 py-3 font-bold tabular-nums">USD {ej.monto.toLocaleString('es-EC')}</td>
                    <td className="px-4 py-3 font-semibold capitalize">{ej.estado}</td>
                    <td className="px-4 py-3 text-right">
                      {canEdit && ej.estado !== 'anulada' && periodo.estado !== 'cerrado' && (
                        <button type="button" onClick={() => setAnnulling(ej)} className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[#B91C1C]/40 px-2.5 text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer">
                          <Ban className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Anular</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {createOpen && (
        <EjecucionFormModal
          clienteId={clienteId}
          periodo={periodo}
          locales={locales}
          campanas={data.campanas.filter((c) => c.periodoId === periodo.id)}
          saldo={balance.saldo}
          role={role}
          onSave={(payload, override) => { onAddExecution(payload, override); setCreateOpen(false); }}
          onClose={() => setCreateOpen(false)}
        />
      )}

      {annulling && (
        <AnularEjecucionModal
          execution={annulling}
          onConfirm={(motivo) => { onAnnulExecution(annulling.id, motivo); setAnnulling(null); }}
          onClose={() => setAnnulling(null)}
        />
      )}
    </div>
  );
}
