import { Save } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../../constants';
import { useApp } from '../../store/AppContext';

const ESTIMATED_SALES_BY_TYPE = [
  { tipo: 'Distribuidor', ventasAnuales: 420000 },
  { tipo: 'Mayorista', ventasAnuales: 260000 },
  { tipo: 'Detallista', ventasAnuales: 110000 },
];

export function SegmentRulesCards() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [pctDep, setPctDep] = useState(state.settings.porcentajePresupuestoDependientes);
  const [metaAct, setMetaAct] = useState(state.settings.reglaBeneficiosMetaActivacion);
  const [metaCom, setMetaCom] = useState(state.settings.reglaBeneficiosMetaComercial);
  const [meses, setMeses] = useState(state.settings.reglaBeneficiosMesesConsecutivos);

  const saveRules = () => {
    if (!guardWrite('actualizar reglas de presupuesto y activación de beneficios')) return;
    const prev = state.settings;
    updateState((s) => ({
      ...s,
      settings: {
        ...s.settings,
        porcentajePresupuestoDependientes: pctDep,
        reglaBeneficiosMetaActivacion: metaAct,
        reglaBeneficiosMetaComercial: metaCom,
        reglaBeneficiosMesesConsecutivos: meses,
      },
    }));
    addAudit(
      'Segmentos, tipos y niveles',
      'Reglas de presupuesto y beneficios',
      `Presupuesto dependientes: ${prev.porcentajePresupuestoDependientes}% -> ${pctDep}%. Activación beneficios: activación ${prev.reglaBeneficiosMetaActivacion}% -> ${metaAct}%, comercial ${prev.reglaBeneficiosMetaComercial}% -> ${metaCom}%, meses ${prev.reglaBeneficiosMesesConsecutivos} -> ${meses}.`
    );
    showToast('exito', 'Reglas actualizadas', 'Presupuesto de dependientes y activación de beneficios guardados.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm space-y-4">
        <div>
          <h3 className="font-display text-[22px] font-bold text-black">
            Presupuesto de dependientes por tipo ({pctDep} % de ventas)
          </h3>
          <p className="text-[13px] text-[#55585E]">
            Cálculo referencial sobre ventas anuales estimadas por tipo de negocio.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-[13px] font-semibold text-black">Porcentaje sobre ventas (%)</label>
          <input
            type="number"
            step={0.1}
            min={0.5}
            max={10}
            value={pctDep}
            onChange={(e) => setPctDep(Number(e.target.value) || 1.5)}
            className="w-24 min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
          />
        </div>
        <div className="divide-y divide-[#C7C9C8]/50 text-[13px]">
          {ESTIMATED_SALES_BY_TYPE.map((row) => (
            <div key={row.tipo} className="py-2.5 flex items-center justify-between gap-2">
              <span className="font-semibold text-black">{row.tipo}</span>
              <span className="text-[#55585E] tabular-nums">
                Ventas {formatCurrency(row.ventasAnuales)} · Presup.:{' '}
                <strong className="text-black">
                  {formatCurrency(Math.round((row.ventasAnuales * pctDep) / 100))}
                </strong>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm space-y-4">
        <div>
          <h3 className="font-display text-[22px] font-bold text-black">
            Reglas de activación de beneficios
          </h3>
          <p className="text-[13px] text-[#55585E]">
            Condiciones mínimas para habilitar beneficios de nivel en cada periodo.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12px] font-semibold text-[#55585E] mb-1">
              Meta activación (%)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={metaAct}
              onChange={(e) => setMetaAct(Number(e.target.value) || 0)}
              className="w-full min-h-[42px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#55585E] mb-1">
              Meta comercial (%)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={metaCom}
              onChange={(e) => setMetaCom(Number(e.target.value) || 0)}
              className="w-full min-h-[42px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#55585E] mb-1">
              Meses consecutivos
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={meses}
              onChange={(e) => setMeses(Number(e.target.value) || 1)}
              className="w-full min-h-[42px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={saveRules}
            className="min-h-[42px] px-4 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" strokeWidth={1.75} />
            <span>Guardar reglas</span>
          </button>
        </div>
      </section>
    </div>
  );
}
