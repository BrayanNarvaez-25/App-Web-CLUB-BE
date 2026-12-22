import { Gift } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NIVEL_LABELS } from '../../constants';
import { getDefaultBenefitsForUser, isCustomizedBenefitSet } from '../../domain/masters';
import { useApp } from '../../store/AppContext';
import { Dependent } from '../../types';
import { ColumnDef, DataTable } from '../ui/DataTable';
import { StatusLabel } from '../ui/StatusLabel';
import { UserBenefitsModal } from './UserBenefitsModal';

export function UserBenefitsTab() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [target, setTarget] = useState<Dependent | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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
  };

  const handleSave = () => {
    if (!target) return;
    const prevCount = target.beneficiosIndividuales.length;
    const customized = isCustomizedBenefitSet(selectedIds, getDefaults(target));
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
      render: (d) => <span className="font-bold text-black tabular-nums">{d.beneficiosIndividuales.length}</span>,
    },
    {
      key: 'esquema',
      header: 'Esquema',
      render: (d) =>
        isCustomizedBenefitSet(d.beneficiosIndividuales, getDefaults(d)) ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FDB71A] text-black text-[12px] font-bold">
            Personalizado
          </span>
        ) : (
          <StatusLabel label="Por perfil y nivel" tone="neutro" />
        ),
    },
  ];

  const subtitle = target
    ? `${profMap.get(target.perfilId)?.nombre ?? target.tipo} · Nivel ${NIVEL_LABELS[bizMap.get(target.negocioId)?.nivelId ?? 'bronce']}`
    : '';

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
      />

      <UserBenefitsModal
        target={target}
        subtitle={subtitle}
        benefits={state.benefits}
        selectedIds={selectedIds}
        onToggleId={(id) =>
          setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
        }
        onResetDefaults={() => target && setSelectedIds(getDefaults(target))}
        onClose={() => setTarget(null)}
        onSave={handleSave}
      />
    </>
  );
}
