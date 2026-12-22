import { Gift, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NIVEL_LABELS } from '../../constants';
import {
  BENEFIT_CATEGORIES,
  getDefaultBenefitsForUser,
  isCustomizedBenefitSet,
} from '../../domain/masters';
import { useApp } from '../../store/AppContext';
import { Dependent } from '../../types';
import { ColumnDef, DataTable } from '../ui/DataTable';
import { Modal } from '../ui/Modal';
import { StatusLabel } from '../ui/StatusLabel';

export function UserBenefitsTab() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [target, setTarget] = useState<Dependent | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [catFilter, setCatFilter] = useState<string>('Todas');

  const bizMap = useMemo(() => new Map(state.businesses.map((b) => [b.id, b])), [state.businesses]);
  const profMap = useMemo(() => new Map(state.profiles.map((p) => [p.id, p])), [state.profiles]);

  const getDefaults = (dep: Dependent) => {
    const biz = bizMap.get(dep.negocioId);
    return getDefaultBenefitsForUser(state.benefits, dep.perfilId, biz?.nivelId ?? 'bronce');
  };

  const openEditor = (dep: Dependent) => {
    if (!guardWrite('asignar beneficios individuales')) return;
    setTarget(dep);
    setSelectedIds(dep.beneficiosIndividuales);
    setCatFilter('Todas');
  };

  const handleSave = () => {
    if (!target) return;
    const prevCount = target.beneficiosIndividuales.length;
    const defaults = getDefaults(target);
    const customized = isCustomizedBenefitSet(selectedIds, defaults);

    updateState((prev) => ({
      ...prev,
      dependents: prev.dependents.map((d) =>
        d.id === target.id ? { ...d, beneficiosIndividuales: selectedIds } : d
      ),
    }));
    addAudit(
      'Maestros · Beneficios',
      'Asignación individual',
      `Usuario "${target.nombre}" (${target.cedula}): beneficios previos ${prevCount} -> nuevos ${selectedIds.length} (${customized ? 'Personalizado' : 'Estándar por perfil y nivel'}).`
    );
    showToast(
      'exito',
      'Beneficios actualizados',
      customized ? `${target.nombre} marcado como Personalizado.` : `${target.nombre} alineado a su perfil y nivel.`
    );
    setTarget(null);
  };

  const columns: ColumnDef<Dependent>[] = [
    {
      key: 'nombre',
      header: 'Usuario',
      sortable: true,
      sortValue: (d) => d.nombre,
      render: (d) => (
        <div>
          <p className="font-semibold text-black">{d.nombre}</p>
          <p className="text-[12px] text-[#55585E] tabular-nums">{d.cedula}</p>
        </div>
      ),
    },
    {
      key: 'perfil',
      header: 'Perfil y nivel',
      render: (d) => {
        const biz = bizMap.get(d.negocioId);
        return (
          <div>
            <p className="font-medium text-black">{profMap.get(d.perfilId)?.nombre ?? d.tipo}</p>
            <p className="text-[12px] text-[#55585E]">
              {biz?.nombre ?? 'Sin negocio'} · {NIVEL_LABELS[biz?.nivelId ?? 'bronce']}
            </p>
          </div>
        );
      },
    },
    {
      key: 'asignados',
      header: 'Beneficios activos',
      align: 'right',
      sortable: true,
      sortValue: (d) => d.beneficiosIndividuales.length,
      render: (d) => (
        <span className="font-bold text-black tabular-nums">{d.beneficiosIndividuales.length}</span>
      ),
    },
    {
      key: 'esquema',
      header: 'Esquema',
      render: (d) => {
        const customized = isCustomizedBenefitSet(d.beneficiosIndividuales, getDefaults(d));
        return customized ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FDB71A] text-black text-[12px] font-bold">
            Personalizado
          </span>
        ) : (
          <StatusLabel label="Por perfil y nivel" tone="neutro" />
        );
      },
    },
  ];

  const modalBenefits =
    catFilter === 'Todas'
      ? state.benefits
      : state.benefits.filter((b) => b.categoria === catFilter);

  return (
    <>
      <DataTable
        data={state.dependents}
        columns={columns}
        searchPlaceholder="Buscar por nombre o cédula..."
        searchKeys={(d) => `${d.nombre} ${d.cedula} ${bizMap.get(d.negocioId)?.nombre ?? ''}`}
        cardTitle={(d) => d.nombre}
        cardSubtitle={(d) => `${profMap.get(d.perfilId)?.nombre ?? d.tipo} · ${d.cedula}`}
        rowActions={(d) => (
          <button
            type="button"
            onClick={() => openEditor(d)}
            className="min-h-[38px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Gift className="w-4 h-4" strokeWidth={1.75} />
            <span>Gestionar</span>
          </button>
        )}
        cardActions={(d) => (
          <button
            type="button"
            onClick={() => openEditor(d)}
            className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Gift className="w-4 h-4" strokeWidth={1.75} />
            <span>Gestionar</span>
          </button>
        )}
      />

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target ? `Beneficios de ${target.nombre}` : 'Beneficios individuales'}
        subtitle={
          target
            ? `${profMap.get(target.perfilId)?.nombre ?? target.tipo} · Nivel ${NIVEL_LABELS[bizMap.get(target.negocioId)?.nivelId ?? 'bronce']}`
            : undefined
        }
        size="lg"
        footer={
          <>
            {target && (
              <button
                type="button"
                onClick={() => setSelectedIds(getDefaults(target))}
                className="min-h-[44px] px-3.5 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 mr-auto cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
                <span>Restaurar por perfil</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setTarget(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar cambios
            </button>
          </>
        }
      >
        {target && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] text-[#55585E]">
                Seleccionados: <strong className="text-black tabular-nums">{selectedIds.length}</strong> de {state.benefits.length}
              </span>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px]"
              >
                <option value="Todas">Todas las categorías</option>
                {BENEFIT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
              {modalBenefits.map((b) => {
                const checked = selectedIds.includes(b.id);
                return (
                  <label
                    key={b.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-[8px] border text-[13px] cursor-pointer ${
                      checked ? 'bg-[#FDB71A]/15 border-[#FDB71A]' : 'border-[#C7C9C8]/70 bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedIds(
                          checked ? selectedIds.filter((id) => id !== b.id) : [...selectedIds, b.id]
                        )
                      }
                      className="mt-0.5 w-4 h-4 accent-[#E30613]"
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold text-black">{b.nombre}</span>
                      <span className="block text-[11px] text-[#55585E]">
                        {b.categoria} · Min. {NIVEL_LABELS[b.nivelMinimo]}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
