import { X } from 'lucide-react';
import { useState } from 'react';
import { sumPlanCategories, validatePlan } from '../../domain/benefitsRules';
import {
  ALL_CATEGORIAS,
  CATEGORIA_LABELS,
  type Categoria,
  type ClienteBeneficios,
  type ModoPlan,
  type PlanBeneficios,
} from '../../types/benefitsContract';

interface PlanEditorModalProps {
  cliente: ClienteBeneficios;
  plan: PlanBeneficios;
  defaultNivelMonto: number;
  onSave: (next: PlanBeneficios) => void;
  onClose: () => void;
}

export function PlanEditorModal({
  cliente,
  plan,
  defaultNivelMonto,
  onSave,
  onClose,
}: PlanEditorModalProps) {
  const [modo, setModo] = useState<ModoPlan>(plan.modo);
  const [montoMensual, setMontoMensual] = useState<string>(String(plan.montoMensual));
  const [porCategoria, setPorCategoria] = useState<Partial<Record<Categoria, number>>>(
    plan.porCategoria ? { ...plan.porCategoria } : {}
  );

  const numericMonto = Number(montoMensual) || 0;
  const catSum = sumPlanCategories(porCategoria);
  const candidate: PlanBeneficios = {
    clienteId: cliente.id,
    anio: plan.anio,
    modo,
    montoMensual: numericMonto,
    porCategoria: modo === 'categoria' ? porCategoria : undefined,
    origen: numericMonto !== defaultNivelMonto || modo === 'categoria' ? 'personalizado' : 'nivel',
  };
  const validationError = validatePlan(candidate);

  const handleCatChange = (cat: Categoria, raw: string) => {
    const val = Math.max(0, Number(raw) || 0);
    setPorCategoria((prev) => ({ ...prev, [cat]: val }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[12px] border border-[#C7C9C8] bg-white p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-[24px] font-bold text-black">Editar plan mensual</h3>
            <p className="text-[13px] text-[#55585E]">
              {cliente.nombre} · {cliente.perfil} · Nivel {cliente.nivel} (base USD {defaultNivelMonto})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-[8px] text-[#55585E] hover:bg-[#F4F5F7]"
            aria-label="Cerrar editor"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Monto mensual (USD)</label>
            <input
              type="number"
              min={1}
              value={montoMensual}
              onChange={(e) => setMontoMensual(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[#C7C9C8] px-3 text-[15px] tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-black">Modo del plan</label>
            <div className="grid grid-cols-2 gap-1 rounded-[8px] border border-[#C7C9C8] p-1">
              {(['monto', 'categoria'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModo(m)}
                  className={`min-h-[36px] rounded-[6px] text-[13px] font-semibold cursor-pointer ${
                    modo === m ? 'bg-black text-white' : 'text-black hover:bg-[#F4F5F7]'
                  }`}
                >
                  {m === 'monto' ? 'Monto' : 'Categoría'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {modo === 'categoria' && (
          <div className="space-y-2.5 rounded-[10px] border border-[#C7C9C8] bg-[#F4F5F7] p-3.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-black">Reparto por categoría (USD)</span>
              <span className={`font-bold tabular-nums ${catSum > numericMonto ? 'text-[#B91C1C]' : 'text-[#15803D]'}`}>
                Suma: USD {catSum} / {numericMonto}
              </span>
            </div>
            {ALL_CATEGORIAS.map((cat) => (
              <div key={cat} className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-black">{CATEGORIA_LABELS[cat]}</span>
                <input
                  type="number"
                  min={0}
                  value={porCategoria[cat] ?? 0}
                  onChange={(e) => handleCatChange(cat, e.target.value)}
                  className="min-h-[40px] w-28 rounded-[8px] border border-[#C7C9C8] bg-white px-2.5 text-right text-[14px] tabular-nums"
                />
              </div>
            ))}
          </div>
        )}

        {validationError && (
          <p className="rounded-[8px] bg-[#FEE2E2] px-3 py-2 text-[13px] font-medium text-[#B91C1C]">
            {validationError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] px-4 text-[14px] font-semibold text-black cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={Boolean(validationError)}
            onClick={() => onSave(candidate)}
            className="min-h-[44px] rounded-[8px] bg-[#E30613] px-5 text-[14px] font-semibold text-white hover:bg-[#BC0510] disabled:opacity-40 cursor-pointer"
          >
            Guardar plan
          </button>
        </div>
      </div>
    </div>
  );
}
