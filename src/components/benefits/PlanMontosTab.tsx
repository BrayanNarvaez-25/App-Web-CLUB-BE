import { Edit3 } from 'lucide-react';
import { useState } from 'react';
import { canEditBenefitsRole } from '../../domain/benefitsRules';
import { useApp } from '../../store/AppContext';
import type {
  BenefitsBackofficeState,
  ClienteBeneficios,
  MontoPorNivel,
  PlanBeneficios,
} from '../../types/benefitsContract';
import { PlanEditorModal } from './PlanEditorModal';

interface PlanMontosTabProps {
  data: BenefitsBackofficeState;
  onUpdateMontoNivel: (
    nivel: MontoPorNivel['nivel'],
    perfil: MontoPorNivel['perfil'],
    monto: number
  ) => void;
  onSavePlan: (next: PlanBeneficios) => void;
}

const NIVELES: MontoPorNivel['nivel'][] = ['Bronce', 'Plata', 'Oro', 'Diamante'];
const PERFILES: MontoPorNivel['perfil'][] = ['Distribuidor', 'Mayorista', 'Detallista'];

export function PlanMontosTab({ data, onUpdateMontoNivel, onSavePlan }: PlanMontosTabProps) {
  const { role, guardWrite } = useApp();
  const canEdit = canEditBenefitsRole(role);
  const [editingClient, setEditingClient] = useState<ClienteBeneficios | null>(null);

  const getBaseMonto = (nivel: MontoPorNivel['nivel'], perfil: MontoPorNivel['perfil']) =>
    data.montosPorNivel.find((m) => m.nivel === nivel && m.perfil === perfil)?.montoMensual ?? 0;

  return (
    <div className="space-y-6">
      <section className="rounded-[12px] border border-[#C7C9C8] bg-white p-5">
        <h3 className="font-display text-[22px] font-bold text-black">
          Montos mensuales por nivel y perfil (USD)
        </h3>
        <p className="mt-1 text-[13px] text-[#55585E]">
          Valores base mensuales. Los clientes con plan por nivel se actualizan automáticamente.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[14px]">
            <thead className="border-b border-[#C7C9C8] text-[#55585E]">
              <tr>
                <th className="py-2.5 pr-4 font-semibold">Perfil</th>
                {NIVELES.map((n) => (
                  <th key={n} className="px-3 py-2.5 font-semibold">{n}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/60">
              {PERFILES.map((perfil) => (
                <tr key={perfil}>
                  <td className="py-3 pr-4 font-semibold text-black">{perfil}</td>
                  {NIVELES.map((nivel) => {
                    const current = getBaseMonto(nivel, perfil);
                    return (
                      <td key={nivel} className="px-3 py-2">
                        <input
                          type="number"
                          min={50}
                          disabled={!canEdit}
                          defaultValue={current}
                          onBlur={(e) => {
                            const next = Number(e.target.value);
                            if (next > 0 && next !== current && guardWrite('editar monto por nivel')) {
                              onUpdateMontoNivel(nivel, perfil, next);
                            }
                          }}
                          className="min-h-[40px] w-24 rounded-[8px] border border-[#C7C9C8] bg-white px-2.5 text-right font-semibold tabular-nums disabled:bg-[#F4F5F7]"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[12px] border border-[#C7C9C8] bg-white p-5">
        <h3 className="font-display text-[22px] font-bold text-black">
          Planes mensuales por cliente ({data.clientes.length})
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[14px]">
            <thead className="border-b border-[#C7C9C8] text-[#55585E]">
              <tr>
                <th className="py-2.5 pr-4 font-semibold">Cliente</th>
                <th className="px-3 py-2.5 font-semibold">Perfil / Nivel</th>
                <th className="px-3 py-2.5 font-semibold">Modo</th>
                <th className="px-3 py-2.5 font-semibold">Monto mensual</th>
                <th className="px-3 py-2.5 font-semibold">Origen</th>
                <th className="py-2.5 pl-3 text-right font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/60">
              {data.clientes.map((cli) => {
                const plan = data.planes.find((p) => p.clienteId === cli.id);
                if (!plan) return null;
                return (
                  <tr key={cli.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-black">{cli.nombre}</p>
                      <p className="text-[12px] text-[#55585E]">{cli.ciudad}</p>
                    </td>
                    <td className="px-3 py-3 text-black">{cli.perfil} · {cli.nivel}</td>
                    <td className="px-3 py-3 font-medium text-black">
                      {plan.modo === 'categoria' ? 'Categoría' : 'Monto'}
                    </td>
                    <td className="px-3 py-3 font-bold text-black tabular-nums">
                      USD {plan.montoMensual.toLocaleString('es-EC')}
                    </td>
                    <td className="px-3 py-3">
                      {plan.origen === 'personalizado' ? (
                        <span className="rounded-[6px] bg-[#FDB71A] px-2.5 py-1 text-[11px] font-bold text-black">
                          Personalizado
                        </span>
                      ) : (
                        <span className="text-[12px] text-[#55585E]">Por nivel</span>
                      )}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => setEditingClient(cli)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-[#C7C9C8] bg-white px-3 text-[13px] font-semibold hover:bg-[#F4F5F7] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Editar plan</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {editingClient && (
        <PlanEditorModal
          cliente={editingClient}
          plan={data.planes.find((p) => p.clienteId === editingClient.id)!}
          defaultNivelMonto={getBaseMonto(editingClient.nivel, editingClient.perfil)}
          onSave={(next) => {
            onSavePlan(next);
            setEditingClient(null);
          }}
          onClose={() => setEditingClient(null)}
        />
      )}
    </div>
  );
}
