import { CheckCircle2, Lock, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import {
  canCloseOrReopenPeriod,
  getClientBalance,
  validateAnnulReason,
} from '../../domain/benefitsRules';
import { useApp } from '../../store/AppContext';
import type { AccionSaldoCierre, BenefitsBackofficeState } from '../../types/benefitsContract';

interface CierrePeriodoTabProps {
  data: BenefitsBackofficeState;
  onUpdatePeriodState: (
    periodoId: string,
    nextEstado: 'abierto' | 'en_ajuste' | 'cerrado',
    detalle: string,
    carryover?: Record<string, AccionSaldoCierre>
  ) => void;
}

export function CierrePeriodoTab({ data, onUpdatePeriodState }: CierrePeriodoTabProps) {
  const { role } = useApp();
  const isAdmin = canCloseOrReopenPeriod(role);
  const [periodoId, setPeriodoId] = useState(data.periodos[0].id);
  const [carryover, setCarryover] = useState<Record<string, AccionSaldoCierre>>({});
  const [reopenReason, setReopenReason] = useState('');
  const [showReopen, setShowReopen] = useState(false);

  const periodo = data.periodos.find((p) => p.id === periodoId) ?? data.periodos[0];
  const savedCarry = data.saldoCierrePorPeriodo[periodo.id] ?? {};

  const getCarryChoice = (cliId: string): AccionSaldoCierre =>
    carryover[cliId] ?? savedCarry[cliId] ?? 'trasladar';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#C7C9C8] bg-white p-4">
        <div className="flex items-center gap-3">
          <select value={periodoId} onChange={(e) => { setPeriodoId(e.target.value); setShowReopen(false); }} className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px] font-semibold">
            {data.periodos.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre} ({p.estado})</option>
            ))}
          </select>
          <span className="rounded-[6px] bg-[#F4F5F7] px-3 py-1.5 text-[12px] font-bold uppercase text-black">
            Estado: {periodo.estado.replace('_', ' ')}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {isAdmin && periodo.estado === 'abierto' && (
            <button
              type="button"
              onClick={() => onUpdatePeriodState(periodo.id, 'en_ajuste', 'Inicio de ventana de cierre y ajuste de campañas.')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black cursor-pointer"
            >
              <Lock className="h-4 w-4" strokeWidth={1.75} />
              <span>Iniciar cierre</span>
            </button>
          )}
          {isAdmin && periodo.estado === 'en_ajuste' && (
            <button
              type="button"
              onClick={() => {
                const map: Record<string, AccionSaldoCierre> = {};
                data.clientes.forEach((c) => { map[c.id] = getCarryChoice(c.id); });
                onUpdatePeriodState(periodo.id, 'cerrado', 'Cierre definitivo con decisión de saldo por cliente.', map);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#E30613] px-4 text-[14px] font-semibold text-white hover:bg-[#BC0510] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
              <span>Confirmar cierre</span>
            </button>
          )}
          {isAdmin && periodo.estado === 'cerrado' && (
            <button
              type="button"
              onClick={() => { setReopenReason(''); setShowReopen((v) => !v); }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#C7C9C8] bg-white px-4 text-[14px] font-semibold text-black cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              <span>Reabrir periodo</span>
            </button>
          )}
        </div>
      </div>

      {showReopen && isAdmin && periodo.estado === 'cerrado' && (
        <div className="flex flex-col gap-3 rounded-[12px] border border-[#B91C1C]/40 bg-[#FEE2E2]/40 p-4 sm:flex-row">
          <input
            type="text"
            value={reopenReason}
            onChange={(e) => setReopenReason(e.target.value)}
            placeholder="Motivo obligatorio para reabrir el periodo (mínimo 10 caracteres)"
            className="min-h-[44px] flex-1 rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[14px]"
          />
          <button
            type="button"
            disabled={Boolean(validateAnnulReason(reopenReason))}
            onClick={() => {
              onUpdatePeriodState(periodo.id, 'en_ajuste', `Reapertura autorizada. Motivo: ${reopenReason.trim()}`);
              setShowReopen(false);
            }}
            className="min-h-[44px] rounded-[8px] bg-[#B91C1C] px-4 text-[14px] font-semibold text-white disabled:opacity-40 cursor-pointer"
          >
            Confirmar reapertura
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-[12px] border border-[#C7C9C8] bg-white">
        <table className="w-full min-w-[680px] text-left text-[13px]">
          <thead className="border-b border-[#C7C9C8] bg-[#F4F5F7] text-[#55585E]">
            <tr>
              <th className="px-4 py-3 font-semibold">Cliente</th>
              <th className="px-4 py-3 font-semibold">Asignado</th>
              <th className="px-4 py-3 font-semibold">Ejecutado</th>
              <th className="px-4 py-3 font-semibold">Saldo</th>
              <th className="px-4 py-3 font-semibold">Saldo no usado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C7C9C8]/60">
            {data.clientes.map((cli) => {
              const plan = data.planes.find((p) => p.clienteId === cli.id);
              const bal = getClientBalance(plan, data.ejecuciones, periodo.id);
              return (
                <tr key={cli.id}>
                  <td className="px-4 py-3 font-semibold text-black">{cli.nombre}</td>
                  <td className="px-4 py-3 tabular-nums">USD {bal.asignado.toLocaleString('es-EC')}</td>
                  <td className="px-4 py-3 tabular-nums">USD {bal.ejecutado.toLocaleString('es-EC')}</td>
                  <td className="px-4 py-3 font-bold tabular-nums">USD {bal.saldo.toLocaleString('es-EC')}</td>
                  <td className="px-4 py-3">
                    <select
                      disabled={!isAdmin || periodo.estado !== 'en_ajuste'}
                      value={getCarryChoice(cli.id)}
                      onChange={(e) => setCarryover((prev) => ({ ...prev, [cli.id]: e.target.value as AccionSaldoCierre }))}
                      className="min-h-[38px] rounded-[6px] border border-[#C7C9C8] bg-white px-2.5 text-[13px] disabled:bg-[#F4F5F7]"
                    >
                      <option value="trasladar">Trasladar al siguiente periodo</option>
                      <option value="sin_efecto">Dejar sin efecto</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
