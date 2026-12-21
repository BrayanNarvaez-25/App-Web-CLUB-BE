import { Edit3, Save } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency, formatNumber } from '../constants';
import { useApp } from '../store/AppContext';
import { LevelRule, TipoNegocio } from '../types';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

const TIPOS: TipoNegocio[] = ['Distribuidor', 'Mayorista', 'Detallista'];

export function SegmentosModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [editLevel, setEditLevel] = useState<LevelRule | null>(null);
  const [presupuesto, setPresupuesto] = useState(0);
  const [metasDraft, setMetasDraft] = useState<LevelRule['metasPorTipo'] | null>(null);

  const openEditLevel = (lvl: LevelRule) => {
    if (!guardWrite('editar metas de nivel')) return;
    setEditLevel(lvl);
    setPresupuesto(lvl.presupuestoAnual);
    setMetasDraft({
      Distribuidor: { ...lvl.metasPorTipo.Distribuidor },
      Mayorista: { ...lvl.metasPorTipo.Mayorista },
      Detallista: { ...lvl.metasPorTipo.Detallista },
    });
  };

  const saveLevel = () => {
    if (!editLevel || !metasDraft) return;
    updateState((prev) => ({
      ...prev,
      levels: prev.levels.map((l) =>
        l.nivelId === editLevel.nivelId
          ? { ...l, presupuestoAnual: Number(presupuesto) || 0, metasPorTipo: metasDraft }
          : l
      ),
    }));
    addAudit(
      'Segmentos, tipos y niveles',
      'Edición nivel',
      `Actualizado nivel ${editLevel.nombre}: presupuesto ${formatCurrency(presupuesto)} y metas por tipo.`
    );
    showToast(
      'exito',
      `Nivel ${editLevel.nombre} actualizado`,
      'Las nuevas metas ya se reflejan en Negocios y niveles.'
    );
    setEditLevel(null);
  };

  const toggleSegment = (id: string) => {
    if (!guardWrite('activar o desactivar segmentos')) return;
    const seg = state.segments.find((s) => s.id === id);
    if (!seg) return;
    updateState((prev) => ({
      ...prev,
      segments: prev.segments.map((s) => (s.id === id ? { ...s, activo: !s.activo } : s)),
    }));
    addAudit(
      'Segmentos, tipos y niveles',
      seg.activo ? 'Desactivación' : 'Activación',
      `Segmento "${seg.nombre}" (${seg.grupo}) actualizado.`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Segmentos, tipos y niveles"
        meta="Maestros"
        description="Estructura comercial de Dependientes y Clientes, junto con presupuestos y metas anuales por tipo de negocio."
      />

      {/* Segmentos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {(['Dependientes', 'Clientes'] as const).map((grupo) => (
          <section key={grupo} className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
            <h3 className="font-display text-[24px] font-bold text-black mb-3">
              Segmento {grupo}
            </h3>
            <div className="divide-y divide-[#C7C9C8]/50">
              {state.segments
                .filter((s) => s.grupo === grupo)
                .map((seg) => (
                  <div key={seg.id} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-black text-[15px]">{seg.nombre}</p>
                      <p className="text-[13px] text-[#55585E] mt-0.5">{seg.descripcion}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSegment(seg.id)}
                      className="shrink-0 min-h-[36px] px-2.5 rounded-[8px] border border-[#C7C9C8]/80 bg-white hover:bg-[#F4F5F7] cursor-pointer"
                    >
                      <StatusLabel label={seg.activo ? 'Activo' : 'Inactivo'} />
                    </button>
                  </div>
                ))}
            </div>
          </section>
        ))}
      </div>

      {/* Niveles y metas */}
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#C7C9C8]/60">
          <h3 className="font-display text-[24px] font-bold text-black">
            Niveles, presupuestos y metas por tipo de negocio
          </h3>
          <p className="text-[13px] text-[#55585E]">
            Los cambios se sincronizan inmediatamente con el módulo Negocios y niveles.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-3">Nivel</th>
                <th className="px-4 py-3 text-right">Presupuesto anual</th>
                <th className="px-4 py-3">Distribuidor (u / % reg.)</th>
                <th className="px-4 py-3">Mayorista (u / % reg.)</th>
                <th className="px-4 py-3">Detallista (u / % reg.)</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50">
              {state.levels.map((lvl) => (
                <tr key={lvl.nivelId} className="hover:bg-[#F4F5F7]/60">
                  <td className="px-4 py-3 font-extrabold text-black">{lvl.nombre}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold">{formatCurrency(lvl.presupuestoAnual)}</td>
                  {TIPOS.map((t) => (
                    <td key={t} className="px-4 py-3 tabular-nums text-[#55585E] whitespace-nowrap">
                      <span className="font-semibold text-black">
                        {formatNumber(lvl.metasPorTipo[t].unidadesAnio)} u
                      </span>{' '}
                      / {lvl.metasPorTipo[t].porcentajeRegistroMin} %
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEditLevel(lvl)}
                      className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Editar</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={Boolean(editLevel && metasDraft)}
        onClose={() => setEditLevel(null)}
        title={`Editar nivel ${editLevel?.nombre ?? ''}`}
        subtitle="Configura presupuesto anual y metas mínimas por tipo de negocio."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setEditLevel(null)} className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={saveLevel} className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Save className="w-4 h-4" strokeWidth={1.75} />
              <span>Guardar cambios</span>
            </button>
          </>
        }
      >
        {metasDraft && (
          <div className="space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">
                Presupuesto anual asignado (USD)
              </label>
              <input
                type="number"
                value={presupuesto}
                onChange={(e) => setPresupuesto(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {TIPOS.map((tipo) => (
                <div key={tipo} className="p-3.5 rounded-[10px] border border-[#C7C9C8]/70 bg-[#F4F5F7]/50 space-y-3">
                  <p className="font-bold text-black text-[14px]">{tipo}</p>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#55585E] mb-1">Unidades / año</label>
                    <input
                      type="number"
                      value={metasDraft[tipo].unidadesAnio}
                      onChange={(e) =>
                        setMetasDraft({
                          ...metasDraft,
                          [tipo]: { ...metasDraft[tipo], unidadesAnio: Number(e.target.value) || 0 },
                        })
                      }
                      className="w-full min-h-[42px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#55585E] mb-1">% mínimo registro</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={metasDraft[tipo].porcentajeRegistroMin}
                      onChange={(e) =>
                        setMetasDraft({
                          ...metasDraft,
                          [tipo]: { ...metasDraft[tipo], porcentajeRegistroMin: Number(e.target.value) || 0 },
                        })
                      }
                      className="w-full min-h-[42px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px] tabular-nums"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
