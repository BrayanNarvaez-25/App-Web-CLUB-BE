import { Edit3, Plus, Save } from 'lucide-react';
import { useState } from 'react';
import { SegmentRulesCards } from '../components/masters/SegmentRulesCards';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';
import { formatCurrency, formatNumber } from '../constants';
import { useApp } from '../store/AppContext';
import { LevelRule, NivelId, SegmentDefinition, TipoNegocio } from '../types';

const TIPOS: TipoNegocio[] = ['Distribuidor', 'Mayorista', 'Detallista'];

export function SegmentosModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [editLevel, setEditLevel] = useState<LevelRule | null>(null);
  const [presupuesto, setPresupuesto] = useState(0);
  const [metasDraft, setMetasDraft] = useState<LevelRule['metasPorTipo'] | null>(null);

  const [newTypeOpen, setNewTypeOpen] = useState(false);
  const [newTypeForm, setNewTypeForm] = useState({
    grupo: 'Clientes' as SegmentDefinition['grupo'],
    nombre: '',
    descripcion: '',
    perfilId: state.profiles[0]?.id ?? 'perf-distribuidor',
  });

  const [newLevelOpen, setNewLevelOpen] = useState(false);
  const [newLevelForm, setNewLevelForm] = useState({
    nombre: '',
    presupuestoAnual: 35000,
    unidades: 3000,
    porcentaje: 92,
  });

  const handleCreateType = () => {
    if (!newTypeForm.nombre.trim()) return;
    const created: SegmentDefinition = {
      id: `seg-${Date.now()}`,
      grupo: newTypeForm.grupo,
      nombre: newTypeForm.nombre.trim(),
      descripcion: newTypeForm.descripcion.trim() || 'Tipo comercial configurado en Maestros.',
      perfilId: newTypeForm.perfilId,
      activo: true,
    };
    updateState((prev) => ({ ...prev, segments: [...prev.segments, created] }));
    addAudit(
      'Segmentos, tipos y niveles',
      'Alta de tipo',
      `Creado tipo "${created.nombre}" en segmento ${created.grupo} con perfil ${created.perfilId}.`
    );
    showToast('exito', 'Tipo creado', created.nombre);
    setNewTypeOpen(false);
    setNewTypeForm({ grupo: 'Clientes', nombre: '', descripcion: '', perfilId: state.profiles[0]?.id ?? 'perf-distribuidor' });
  };

  const handleCreateLevel = () => {
    if (!newLevelForm.nombre.trim()) return;
    const created: LevelRule = {
      nivelId: newLevelForm.nombre.trim().toLowerCase().replace(/\s+/g, '_') as NivelId,
      nombre: newLevelForm.nombre.trim(),
      orden: state.levels.length + 1,
      presupuestoAnual: Number(newLevelForm.presupuestoAnual) || 10000,
      metasPorTipo: {
        Distribuidor: { unidadesAnio: Number(newLevelForm.unidades) || 2500, porcentajeRegistroMin: Number(newLevelForm.porcentaje) || 85 },
        Mayorista: { unidadesAnio: Number(newLevelForm.unidades) || 2500, porcentajeRegistroMin: Number(newLevelForm.porcentaje) || 85 },
        Detallista: { unidadesAnio: Number(newLevelForm.unidades) || 2500, porcentajeRegistroMin: Number(newLevelForm.porcentaje) || 85 },
      },
    };
    updateState((prev) => ({ ...prev, levels: [...prev.levels, created] }));
    addAudit(
      'Segmentos, tipos y niveles',
      'Alta de nivel',
      `Creado nivel "${created.nombre}" con presupuesto ${formatCurrency(created.presupuestoAnual)}.`
    );
    showToast('exito', 'Nivel creado', created.nombre);
    setNewLevelOpen(false);
    setNewLevelForm({ nombre: '', presupuestoAnual: 35000, unidades: 3000, porcentaje: 92 });
  };

  const assignProfileToSegment = (seg: SegmentDefinition, nextProfileId: string) => {
    if (!guardWrite('asignar perfil a un tipo')) return;
    const prevProf = state.profiles.find((p) => p.id === seg.perfilId)?.nombre ?? 'Sin asignar';
    const nextProf = state.profiles.find((p) => p.id === nextProfileId)?.nombre ?? nextProfileId;
    updateState((prev) => ({
      ...prev,
      segments: prev.segments.map((s) => (s.id === seg.id ? { ...s, perfilId: nextProfileId } : s)),
    }));
    addAudit(
      'Segmentos, tipos y niveles',
      'Asignación de perfil',
      `Tipo "${seg.nombre}": perfil previo "${prevProf}" -> nuevo "${nextProf}".`
    );
    showToast('exito', 'Perfil asignado', `${seg.nombre} -> ${nextProf}`);
  };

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
        description="Estructura comercial de Dependientes y Clientes, presupuestos, reglas de beneficios y metas por tipo de negocio."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (!guardWrite('crear un tipo')) return;
                setNewTypeOpen(true);
              }}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[14px] font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Nuevo tipo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!guardWrite('crear un nivel')) return;
                setNewLevelOpen(true);
              }}
              className="min-h-[44px] px-4 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[14px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Nuevo nivel</span>
            </button>
          </div>
        }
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
                  <div key={seg.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-black text-[15px]">{seg.nombre}</p>
                      <p className="text-[13px] text-[#55585E] mt-0.5">{seg.descripcion}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Perfil asignado a ${seg.nombre}`}
                        value={seg.perfilId ?? ''}
                        onChange={(e) => assignProfileToSegment(seg, e.target.value)}
                        className="min-h-[36px] px-2.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[12px] font-semibold text-black"
                      >
                        <option value="">Sin perfil</option>
                        {state.profiles.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleSegment(seg.id)}
                        className="min-h-[36px] px-2.5 rounded-[8px] border border-[#C7C9C8]/80 bg-white hover:bg-[#F4F5F7] cursor-pointer"
                      >
                        <StatusLabel label={seg.activo ? 'Activo' : 'Inactivo'} />
                      </button>
                    </div>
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

      <SegmentRulesCards />

      <Modal
        open={newTypeOpen}
        onClose={() => setNewTypeOpen(false)}
        title="Nuevo tipo de participante o negocio"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setNewTypeOpen(false)} className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={handleCreateType} className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer">
              Crear tipo
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Segmento</label>
            <select
              value={newTypeForm.grupo}
              onChange={(e) => setNewTypeForm({ ...newTypeForm, grupo: e.target.value as SegmentDefinition['grupo'] })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
            >
              <option value="Dependientes">Dependientes</option>
              <option value="Clientes">Clientes</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nombre del tipo</label>
            <input
              value={newTypeForm.nombre}
              onChange={(e) => setNewTypeForm({ ...newTypeForm, nombre: e.target.value })}
              placeholder="Ej.: Flota corporativa"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Perfil asignado</label>
            <select
              value={newTypeForm.perfilId}
              onChange={(e) => setNewTypeForm({ ...newTypeForm, perfilId: e.target.value })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
            >
              {state.profiles.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Descripción</label>
            <textarea
              rows={2}
              value={newTypeForm.descripcion}
              onChange={(e) => setNewTypeForm({ ...newTypeForm, descripcion: e.target.value })}
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={newLevelOpen}
        onClose={() => setNewLevelOpen(false)}
        title="Nuevo nivel comercial"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setNewLevelOpen(false)} className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={handleCreateLevel} className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer">
              Crear nivel
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nombre del nivel</label>
            <input
              value={newLevelForm.nombre}
              onChange={(e) => setNewLevelForm({ ...newLevelForm, nombre: e.target.value })}
              placeholder="Ej.: Platino"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Presupuesto anual (USD)</label>
            <input
              type="number"
              value={newLevelForm.presupuestoAnual}
              onChange={(e) => setNewLevelForm({ ...newLevelForm, presupuestoAnual: Number(e.target.value) })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Unidades / año</label>
              <input
                type="number"
                value={newLevelForm.unidades}
                onChange={(e) => setNewLevelForm({ ...newLevelForm, unidades: Number(e.target.value) })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">% mínimo reg.</label>
              <input
                type="number"
                value={newLevelForm.porcentaje}
                onChange={(e) => setNewLevelForm({ ...newLevelForm, porcentaje: Number(e.target.value) })}
                className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[15px] tabular-nums"
              />
            </div>
          </div>
        </div>
      </Modal>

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
