import { Edit3, Gift, Plus } from 'lucide-react';
import { useState } from 'react';
import { BenefitFormModal, BenefitFormState } from '../components/benefits/BenefitFormModal';
import { BenefitMatrixTab } from '../components/benefits/BenefitMatrixTab';
import { BenefitRequestsTab } from '../components/benefits/BenefitRequestsTab';
import { UserBenefitsTab } from '../components/benefits/UserBenefitsTab';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';
import { NIVEL_LABELS } from '../constants';
import { BENEFIT_CATEGORIES } from '../domain/masters';
import { useApp } from '../store/AppContext';
import { BenefitMaster } from '../types';

type BenefitTab = 'catalogo' | 'matriz' | 'usuarios' | 'solicitudes';

export function BeneficiosModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [activeTab, setActiveTab] = useState<BenefitTab>('catalogo');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BenefitMaster | null>(null);
  const [form, setForm] = useState<BenefitFormState>({
    nombre: '',
    categoria: 'Branding y señalética',
    nivelMinimo: 'bronce',
    perfilesIds: [],
    descripcion: '',
    activo: true,
  });

  const openCreate = () => {
    if (!guardWrite('crear un beneficio')) return;
    setEditing(null);
    setForm({
      nombre: '',
      categoria: 'Branding y señalética',
      nivelMinimo: 'bronce',
      perfilesIds: [state.profiles[0]?.id ?? 'perf-dependiente'],
      descripcion: '',
      activo: true,
    });
    setModalOpen(true);
  };

  const openEdit = (b: BenefitMaster) => {
    if (!guardWrite('editar un beneficio')) return;
    setEditing(b);
    setForm({
      nombre: b.nombre,
      categoria: b.categoria,
      nivelMinimo: b.nivelMinimo,
      perfilesIds: b.perfilesIds,
      descripcion: b.descripcion,
      activo: b.activo,
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.nombre.trim()) return;
    if (editing) {
      updateState((prev) => ({
        ...prev,
        benefits: prev.benefits.map((b) => (b.id === editing.id ? { ...form, id: editing.id } : b)),
      }));
      addAudit(
        'Maestros · Beneficios',
        'Edición',
        `Beneficio "${editing.nombre}" -> "${form.nombre}" (${editing.categoria} -> ${form.categoria}, nivel ${editing.nivelMinimo} -> ${form.nivelMinimo}).`
      );
      showToast('exito', 'Beneficio actualizado', form.nombre);
    } else {
      updateState((prev) => ({
        ...prev,
        benefits: [{ ...form, id: `ben-${Date.now()}` }, ...prev.benefits],
      }));
      addAudit(
        'Maestros · Beneficios',
        'Alta',
        `Creado beneficio "${form.nombre}" en ${form.categoria} (nivel mínimo ${form.nivelMinimo}).`
      );
      showToast('exito', 'Beneficio creado', form.nombre);
    }
    setModalOpen(false);
  };

  const filteredBenefits =
    categoryFilter === 'Todas'
      ? state.benefits
      : state.benefits.filter((b) => b.categoria === categoryFilter);

  const columns: ColumnDef<BenefitMaster>[] = [
    {
      key: 'nombre',
      header: 'Beneficio',
      sortable: true,
      sortValue: (b) => b.nombre,
      csvValue: (b) => b.nombre,
      render: (b) => (
        <div className="flex items-start gap-2.5">
          <Gift className="w-4 h-4 text-[#E30613] mt-1 shrink-0" strokeWidth={1.75} />
          <div>
            <p className="font-semibold text-black">{b.nombre}</p>
            <p className="text-[12px] text-[#55585E] max-w-sm">{b.descripcion}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'categoria',
      header: 'Categoría',
      sortable: true,
      sortValue: (b) => b.categoria,
      csvValue: (b) => b.categoria,
      render: (b) => <span className="font-medium text-black">{b.categoria}</span>,
    },
    {
      key: 'nivel',
      header: 'Nivel mínimo',
      sortable: true,
      sortValue: (b) => b.nivelMinimo,
      csvValue: (b) => NIVEL_LABELS[b.nivelMinimo],
      render: (b) => <span className="font-bold text-black">{NIVEL_LABELS[b.nivelMinimo]}</span>,
    },
    {
      key: 'perfiles',
      header: 'Perfiles incluidos',
      render: (b) => (
        <span className="text-[13px] text-[#55585E]">
          {b.perfilesIds
            .map((id) => state.profiles.find((p) => p.id === id)?.nombre)
            .filter(Boolean)
            .join(', ') || 'Sin asignar'}
        </span>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (b) => <StatusLabel label={b.activo ? 'Activo' : 'Inactivo'} />,
    },
  ];

  const tabs: { id: BenefitTab; label: string }[] = [
    { id: 'catalogo', label: `Catálogo (${state.benefits.length})` },
    { id: 'matriz', label: 'Matriz beneficios x perfiles' },
    { id: 'usuarios', label: 'Asignación por usuario' },
    { id: 'solicitudes', label: `Solicitudes (${state.benefitRequests.length})` },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Beneficios del programa"
        meta={`Maestros · ${state.benefits.length} beneficios en ${BENEFIT_CATEGORIES.length} categorías`}
        description="Administra el catálogo de beneficios, la matriz por perfil, la asignación individual y las solicitudes de negocios."
        actions={
          activeTab === 'catalogo' && (
            <button
              type="button"
              onClick={openCreate}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-5 h-5" strokeWidth={1.75} />
              <span>Nuevo beneficio</span>
            </button>
          )
        }
      />

      <div className="flex flex-wrap gap-2 border-b border-[#C7C9C8]/70 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-black text-white'
                : 'bg-white border border-[#C7C9C8] text-black hover:bg-[#F4F5F7]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'catalogo' && (
        <DataTable
          data={filteredBenefits}
          columns={columns}
          pageSize={10}
          searchPlaceholder="Buscar beneficio o descripción..."
          searchKeys={(b) => `${b.nombre} ${b.categoria} ${b.descripcion}`}
          csvFilename="beneficios-club-energia.csv"
          filterSlot={
            <select
              aria-label="Filtrar beneficios por categoría"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px]"
            >
              <option value="Todas">Todas las categorías ({state.benefits.length})</option>
              {BENEFIT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({state.benefits.filter((b) => b.categoria === cat).length})
                </option>
              ))}
            </select>
          }
          cardTitle={(b) => b.nombre}
          cardSubtitle={(b) => `${b.categoria} · Nivel ${NIVEL_LABELS[b.nivelMinimo]}`}
          rowActions={(b) => (
            <button
              type="button"
              onClick={() => openEdit(b)}
              className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Editar</span>
            </button>
          )}
          cardActions={(b) => (
            <button
              type="button"
              onClick={() => openEdit(b)}
              className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Editar</span>
            </button>
          )}
        />
      )}

      {activeTab === 'matriz' && <BenefitMatrixTab />}
      {activeTab === 'usuarios' && <UserBenefitsTab />}
      {activeTab === 'solicitudes' && <BenefitRequestsTab />}

      <BenefitFormModal
        open={modalOpen}
        isEditing={Boolean(editing)}
        form={form}
        levels={state.levels}
        profiles={state.profiles}
        onChange={setForm}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}
