import {
  CheckCircle2,
  Edit3,
  FileSpreadsheet,
  Gift,
  History,
  KeyRound,
  Plus,
  Power,
  Unlock,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ParticipantHistoryModal } from '../components/participants/ParticipantHistoryModal';
import { BulkUploadModal } from '../components/ui/BulkUploadModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';
import { formatNumber } from '../constants';
import { getDefaultBenefitsForUser, isCustomizedBenefitSet } from '../domain/masters';
import {
  unlockDependent,
  ValidatedDependentRow,
  validateDependentRows,
} from '../domain/participants';
import { useApp } from '../store/AppContext';
import { Dependent, SegmentoDependiente } from '../types';
import { exportToXlsx } from '../utils/spreadsheet';

const DEPENDENT_BULK_HEADERS = ['cedula', 'nombre', 'correo', 'tienda'];
const DEPENDENT_SAMPLE_ROWS = [
  ['9900008801', 'Renata Delgado', 'renata.delgado@demo-club.ec', 'Matriz Kennedy'],
  ['9900008802', 'Diego Tipán', 'diego.tipan@demo-club.ec', 'Sucursal El Recreo'],
  ['123', 'Registro Invalido', 'sin-correo', 'Matriz'],
];

export function DependientesModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [estadoFilter, setEstadoFilter] = useState('Todos');
  const [tipoFilter, setTipoFilter] = useState('Todos');
  const [negocioFilter, setNegocioFilter] = useState('Todos');

  const [editModal, setEditModal] = useState<Dependent | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({
    cedula: '',
    nombre: '',
    correo: '',
    telefono: '',
    negocioId: state.businesses[0]?.id ?? 'neg-01',
    tienda: '',
    tipo: 'Dependiente' as SegmentoDependiente,
    perfilId: state.profiles[0]?.id ?? 'perf-dependiente',
    beneficiosIndividuales: [] as string[],
  });
  const [formError, setFormError] = useState('');

  const [csvOpen, setCsvOpen] = useState(false);

  const [benefitTarget, setBenefitTarget] = useState<Dependent | null>(null);
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);

  const [toggleTarget, setToggleTarget] = useState<Dependent | null>(null);
  const [unlockTarget, setUnlockTarget] = useState<Dependent | null>(null);
  const [historyTarget, setHistoryTarget] = useState<Dependent | null>(null);

  const filtered = useMemo(() => {
    return state.dependents.filter((d) => {
      if (estadoFilter !== 'Todos' && d.estado !== estadoFilter) return false;
      if (tipoFilter !== 'Todos' && d.tipo !== tipoFilter) return false;
      if (negocioFilter !== 'Todos' && d.negocioId !== negocioFilter) return false;
      return true;
    });
  }, [state.dependents, estadoFilter, tipoFilter, negocioFilter]);

  const pendingSubs = useMemo(
    () => state.dependents.filter((d) => d.estado === 'Pendiente'),
    [state.dependents]
  );

  const bizName = (id: string) => state.businesses.find((b) => b.id === id)?.nombre ?? '—';
  const profileName = (id: string) => state.profiles.find((p) => p.id === id)?.nombre ?? id;

  const defaultBenefitsFor = (perfilId: string, negocioId: string) => {
    const biz = state.businesses.find((b) => b.id === negocioId);
    return getDefaultBenefitsForUser(state.benefits, perfilId, biz?.nivelId ?? 'bronce');
  };

  const openCreate = () => {
    if (!guardWrite('dar de alta un dependiente')) return;
    setIsNew(true);
    setEditModal(null);
    const defaultBizId = state.businesses[0]?.id ?? 'neg-01';
    const defaultPerfilId =
      state.profiles.find((p) => p.segmento === 'Dependientes')?.id ?? 'perf-dependiente';
    setForm({
      cedula: '',
      nombre: '',
      correo: '',
      telefono: '099-000-',
      negocioId: defaultBizId,
      tienda: 'Matriz Principal',
      tipo: 'Dependiente',
      perfilId: defaultPerfilId,
      beneficiosIndividuales: defaultBenefitsFor(defaultPerfilId, defaultBizId),
    });
    setFormError('');
    setEditModal({} as Dependent);
  };

  const openEdit = (d: Dependent) => {
    if (!guardWrite('editar un dependiente')) return;
    setIsNew(false);
    setForm({
      cedula: d.cedula,
      nombre: d.nombre,
      correo: d.correo,
      telefono: d.telefono,
      negocioId: d.negocioId,
      tienda: d.tienda,
      tipo: d.tipo,
      perfilId: d.perfilId,
      beneficiosIndividuales: d.beneficiosIndividuales,
    });
    setFormError('');
    setEditModal(d);
  };

  const handleSave = () => {
    if (!/^\d{10}$/.test(form.cedula.trim())) {
      setFormError('La cédula ficticia debe tener exactamente 10 dígitos numéricos.');
      return;
    }
    if (!form.nombre.trim() || !form.correo.includes('@') || !form.tienda.trim()) {
      setFormError('Completa nombre, correo válido y tienda asignada.');
      return;
    }
    if (isNew) {
      const nuevo: Dependent = {
        id: `dep-${Date.now()}`,
        cedula: form.cedula.trim(),
        nombre: form.nombre.trim(),
        correo: form.correo.trim(),
        telefono: form.telefono.trim() || '099-000-0000',
        negocioId: form.negocioId,
        tienda: form.tienda.trim(),
        tipo: form.tipo,
        perfilId: form.perfilId,
        estado: 'Activo',
        saldo: 0,
        puntosPeriodo: 0,
        activaciones: 0,
        ultimoIngreso: '2026-12-21',
        aceptaPush: true,
        aceptaComunicaciones: true,
        beneficiosIndividuales: form.beneficiosIndividuales,
      };
      updateState((prev) => ({ ...prev, dependents: [nuevo, ...prev.dependents] }));
      addAudit('Dependientes', 'Alta', `Registrado ${nuevo.nombre} (${nuevo.cedula}) en ${bizName(nuevo.negocioId)}.`);
      showToast('exito', 'Dependiente registrado', `${nuevo.nombre} fue agregado al programa.`);
    } else if (editModal) {
      updateState((prev) => ({
        ...prev,
        dependents: prev.dependents.map((item) =>
          item.id === editModal.id
            ? {
                ...item,
                cedula: form.cedula.trim(),
                nombre: form.nombre.trim(),
                correo: form.correo.trim(),
                telefono: form.telefono.trim(),
                negocioId: form.negocioId,
                tienda: form.tienda.trim(),
                tipo: form.tipo,
                perfilId: form.perfilId,
              }
            : item
        ),
      }));
      addAudit('Dependientes', 'Edición', `Actualizado registro de ${form.nombre.trim()} (${form.cedula}).`);
      showToast('exito', 'Cambios guardados', `${form.nombre.trim()} fue actualizado.`);
    }
    setEditModal(null);
  };

  const approvePending = (d: Dependent) => {
    if (!guardWrite('aprobar subdistribuidores')) return;
    updateState((prev) => ({
      ...prev,
      dependents: prev.dependents.map((item) =>
        item.id === d.id ? { ...item, estado: 'Activo' } : item
      ),
    }));
    addAudit('Dependientes', 'Aprobación', `Aprobado subdistribuidor ${d.nombre} (${d.cedula}).`);
    showToast('exito', 'Subdistribuidor aprobado', `${d.nombre} ya puede registrar garantías.`);
  };

  const handleResetPassword = (d: Dependent) => {
    if (!guardWrite('restablecer clave')) return;
    addAudit('Dependientes', 'Restablecer clave', `Enviado enlace temporal a ${d.correo}.`);
    showToast('info', 'Clave restablecida', `Se envió acceso temporal a ${d.correo}.`);
  };

  const confirmToggleEstado = () => {
    if (!toggleTarget) return;
    const next = toggleTarget.estado === 'Activo' ? 'Inactivo' : 'Activo';
    updateState((prev) => ({
      ...prev,
      dependents: prev.dependents.map((item) =>
        item.id === toggleTarget.id ? { ...item, estado: next } : item
      ),
    }));
    addAudit(
      'Dependientes',
      next === 'Activo' ? 'Activación' : 'Desactivación',
      `${toggleTarget.nombre} cambió de estado a ${next}.`
    );
    showToast('exito', `Estado actualizado: ${next}`, toggleTarget.nombre);
    setToggleTarget(null);
  };

  const handleImportValidRows = (valid: ValidatedDependentRow[]) => {
    if (valid.length === 0) return;
    const defaultBizId = state.businesses[0]?.id ?? 'neg-01';
    const defaultPerfilId = state.profiles[0]?.id ?? 'perf-dependiente';
    const defaultBens = defaultBenefitsFor(defaultPerfilId, defaultBizId);
    const created: Dependent[] = valid.map((r, i) => ({
      id: `dep-bulk-${Date.now()}-${i}`,
      cedula: r.cedula,
      nombre: r.nombre,
      correo: r.correo,
      telefono: '099-000-9900',
      negocioId: defaultBizId,
      tienda: r.tienda,
      tipo: 'Dependiente',
      perfilId: defaultPerfilId,
      estado: 'Activo',
      saldo: 0,
      puntosPeriodo: 0,
      activaciones: 0,
      ultimoIngreso: '2026-12-21',
      aceptaPush: true,
      aceptaComunicaciones: true,
      beneficiosIndividuales: defaultBens,
    }));
    updateState((prev) => ({ ...prev, dependents: [...created, ...prev.dependents] }));
    addAudit(
      'Dependientes',
      'Carga masiva',
      `Importados ${created.length} dependientes válidos (total: ${state.dependents.length} -> ${state.dependents.length + created.length}).`
    );
    showToast('exito', 'Carga masiva completada', `Se incorporaron ${created.length} registros válidos.`);
  };

  const confirmUnlock = () => {
    if (!unlockTarget) return;
    updateState((prev) => ({
      ...prev,
      dependents: unlockDependent(prev.dependents, unlockTarget.id),
    }));
    addAudit(
      'Dependientes',
      'Desbloqueo de usuario',
      `${unlockTarget.nombre} (${unlockTarget.cedula}): estado previo "Bloqueado" -> nuevo "Activo" (límite configurado: ${state.settings.intentosFallidosBloqueo} intentos fallidos).`
    );
    showToast('exito', 'Usuario desbloqueado', `${unlockTarget.nombre} volvió al estado Activo.`);
    setUnlockTarget(null);
  };

  const handleExportExcel = () => {
    exportToXlsx(
      'participantes-y-saldos.xlsx',
      ['Cédula', 'Nombre', 'Correo', 'Negocio', 'Tienda', 'Tipo', 'Perfil', 'Estado', 'Saldo', 'Puntos periodo', 'Activaciones', 'Último ingreso'],
      filtered.map((d) => [
        d.cedula,
        d.nombre,
        d.correo,
        bizName(d.negocioId),
        d.tienda,
        d.tipo,
        profileName(d.perfilId),
        d.estado,
        d.saldo,
        d.puntosPeriodo,
        d.activaciones,
        d.ultimoIngreso,
      ])
    );
    addAudit('Dependientes', 'Exportar Excel', `Exportados ${filtered.length} participantes y saldos a .xlsx.`);
    showToast('exito', 'Excel generado', 'Se descargó participantes-y-saldos.xlsx');
  };

  const saveIndividualBenefits = () => {
    if (!benefitTarget) return;
    const prevCount = benefitTarget.beneficiosIndividuales.length;
    const defaults = defaultBenefitsFor(benefitTarget.perfilId, benefitTarget.negocioId);
    const customized = isCustomizedBenefitSet(selectedBenefits, defaults);
    updateState((prev) => ({
      ...prev,
      dependents: prev.dependents.map((d) =>
        d.id === benefitTarget.id ? { ...d, beneficiosIndividuales: selectedBenefits } : d
      ),
    }));
    addAudit(
      'Dependientes',
      'Beneficios individuales',
      `${benefitTarget.nombre}: beneficios previos ${prevCount} -> nuevos ${selectedBenefits.length} (${customized ? 'Personalizado' : 'Estándar por perfil y nivel'}).`
    );
    showToast(
      'exito',
      'Beneficios actualizados',
      customized ? `${benefitTarget.nombre} marcado como Personalizado.` : benefitTarget.nombre
    );
    setBenefitTarget(null);
  };

  const columns: ColumnDef<Dependent>[] = [
    {
      key: 'cedula',
      header: 'Cédula',
      sortable: true,
      sortValue: (d) => d.cedula,
      csvValue: (d) => d.cedula,
      render: (d) => <span className="tabular-nums font-medium">{d.cedula}</span>,
    },
    {
      key: 'nombre',
      header: 'Participante',
      sortable: true,
      sortValue: (d) => d.nombre,
      csvValue: (d) => d.nombre,
      hideOnCard: true,
      render: (d) => (
        <div className="min-w-0">
          <p className="font-semibold text-black">{d.nombre}</p>
          <p className="text-[12px] text-[#55585E] truncate">{d.tipo} · {d.correo}</p>
        </div>
      ),
    },
    {
      key: 'negocio',
      header: 'Distribuidor / Tienda',
      csvValue: (d) => `${bizName(d.negocioId)} - ${d.tienda}`,
      render: (d) => (
        <div className="min-w-0">
          <p className="font-medium text-black truncate max-w-[200px]">{bizName(d.negocioId)}</p>
          <p className="text-[12px] text-[#55585E] truncate max-w-[200px]">{d.tienda}</p>
        </div>
      ),
    },
    {
      key: 'perfil',
      header: 'Perfil',
      csvValue: (d) => profileName(d.perfilId),
      render: (d) => {
        const customized = isCustomizedBenefitSet(
          d.beneficiosIndividuales,
          defaultBenefitsFor(d.perfilId, d.negocioId)
        );
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#55585E] text-[13px]">{profileName(d.perfilId)}</span>
            {customized && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#FDB71A] text-black text-[11px] font-bold">
                Personalizado
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'estado',
      header: 'Estado',
      sortable: true,
      sortValue: (d) => d.estado,
      csvValue: (d) => d.estado,
      render: (d) => <StatusLabel label={d.estado} />,
    },
    {
      key: 'saldo',
      header: 'Saldo',
      align: 'right',
      sortable: true,
      sortValue: (d) => d.saldo,
      csvValue: (d) => d.saldo,
      render: (d) => <span className="font-bold text-black">{formatNumber(d.saldo)}</span>,
    },
    {
      key: 'periodo',
      header: 'Pts periodo',
      align: 'right',
      sortable: true,
      sortValue: (d) => d.puntosPeriodo,
      csvValue: (d) => d.puntosPeriodo,
      render: (d) => formatNumber(d.puntosPeriodo),
    },
    {
      key: 'activaciones',
      header: 'Activ.',
      align: 'right',
      sortable: true,
      sortValue: (d) => d.activaciones,
      csvValue: (d) => d.activaciones,
      render: (d) => formatNumber(d.activaciones),
    },
    {
      key: 'ingreso',
      header: 'Último ingreso',
      sortable: true,
      sortValue: (d) => d.ultimoIngreso,
      csvValue: (d) => d.ultimoIngreso,
      render: (d) => <span className="tabular-nums text-[13px] text-[#55585E]">{d.ultimoIngreso}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dependientes y subdistribuidores"
        meta={`Participantes · ${state.dependents.length} registros`}
        description="Administración de cuentas, carga masiva CSV con validación previa, restablecimiento de clave y beneficios individuales."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportExcel}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[14px] font-semibold text-black inline-flex items-center gap-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Exportar Excel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!guardWrite('cargar un archivo masivo')) return;
                setCsvOpen(true);
              }}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[14px] font-semibold text-black inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Carga masiva</span>
            </button>
            <button
              type="button"
              data-tour="btn-nuevo-dependiente"
              onClick={openCreate}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              <span>Nuevo dependiente</span>
            </button>
          </>
        }
      />

      {/* Aprobación de subdistribuidores pendientes */}
      {pendingSubs.length > 0 && (
        <section className="bg-[#FDB71A]/15 border border-[#FDB71A]/70 rounded-[14px] p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <div>
              <h3 className="font-display text-[22px] font-bold text-black leading-tight">
                Subdistribuidores pendientes de aprobación ({pendingSubs.length})
              </h3>
              <p className="text-[13px] text-black/80">
                Valida la vinculación al distribuidor antes de habilitar el registro de garantías.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {pendingSubs.map((sub) => (
              <div key={sub.id} className="bg-white rounded-[10px] border border-[#C7C9C8]/70 p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[14px] font-bold text-black">{sub.nombre}</p>
                  <p className="text-[12px] text-[#55585E] tabular-nums">{sub.cedula} · {bizName(sub.negocioId)}</p>
                  <p className="text-[12px] text-[#55585E] mt-0.5">{sub.tienda}</p>
                </div>
                <button
                  type="button"
                  onClick={() => approvePending(sub)}
                  className="min-h-[40px] w-full rounded-[8px] bg-black hover:bg-[#1C1C20] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#FDB71A]" strokeWidth={1.75} />
                  <span>Aprobar cuenta</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Buscar por nombre, cédula, correo o tienda..."
        searchKeys={(d) => `${d.nombre} ${d.cedula} ${d.correo} ${d.tienda} ${bizName(d.negocioId)}`}
        csvFilename="dependientes-club-energia.csv"
        onExportCsv={() => addAudit('Dependientes', 'Exportar CSV', `Exportados ${filtered.length} dependientes.`)}
        cardTitle={(d) => d.nombre}
        cardSubtitle={(d) => `${d.tipo} · ${bizName(d.negocioId)}`}
        filterSlot={
          <>
            <select
              aria-label="Filtrar por estado"
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-medium text-black"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Bloqueado">Bloqueado</option>
            </select>
            <select
              aria-label="Filtrar por tipo"
              value={tipoFilter}
              onChange={(e) => setTipoFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-medium text-black"
            >
              <option value="Todos">Todos los tipos</option>
              <option value="Dependiente">Dependiente</option>
              <option value="Subdistribuidor">Subdistribuidor</option>
            </select>
            <select
              aria-label="Filtrar por distribuidor"
              value={negocioFilter}
              onChange={(e) => setNegocioFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-medium text-black max-w-[200px]"
            >
              <option value="Todos">Todos los negocios</option>
              {state.businesses.map((b) => (
                <option key={b.id} value={b.id}>{b.nombre}</option>
              ))}
            </select>
          </>
        }
        rowActions={(d) => (
          <>
            {d.estado === 'Bloqueado' && (
              <button
                type="button"
                onClick={() => {
                  if (!guardWrite('desbloquear un participante')) return;
                  setUnlockTarget(d);
                }}
                title="Desbloquear usuario"
                className="min-h-[34px] px-2.5 rounded-[8px] bg-[#FDB71A] hover:bg-[#e5a616] text-black text-[12px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Desbloquear</span>
              </button>
            )}
            {d.estado === 'Pendiente' && (
              <button
                type="button"
                onClick={() => approvePending(d)}
                title="Aprobar subdistribuidor"
                className="w-9 h-9 rounded-[8px] hover:bg-[#15803D]/10 text-[#15803D] flex items-center justify-center cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setHistoryTarget(d)}
              title="Historial de garantías y puntos"
              className="w-9 h-9 rounded-[8px] hover:bg-[#F4F5F7] text-black flex items-center justify-center cursor-pointer"
            >
              <History className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => openEdit(d)}
              title="Editar"
              className="w-9 h-9 rounded-[8px] hover:bg-[#F4F5F7] text-black flex items-center justify-center cursor-pointer"
            >
              <Edit3 className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!guardWrite('editar beneficios individuales')) return;
                setSelectedBenefits(d.beneficiosIndividuales);
                setBenefitTarget(d);
              }}
              title="Beneficios individuales"
              className="w-9 h-9 rounded-[8px] hover:bg-[#FDB71A]/20 text-black flex items-center justify-center cursor-pointer"
            >
              <Gift className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => handleResetPassword(d)}
              title="Restablecer clave"
              className="w-9 h-9 rounded-[8px] hover:bg-[#F4F5F7] text-[#55585E] hover:text-black flex items-center justify-center cursor-pointer"
            >
              <KeyRound className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!guardWrite('cambiar el estado del participante')) return;
                setToggleTarget(d);
              }}
              title={d.estado === 'Activo' ? 'Desactivar' : 'Activar'}
              className="w-9 h-9 rounded-[8px] hover:bg-[#B91C1C]/10 text-[#B91C1C] flex items-center justify-center cursor-pointer"
            >
              <Power className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </>
        )}
      />

      {/* Modal Alta / Edición */}
      <Modal
        open={Boolean(editModal)}
        onClose={() => setEditModal(null)}
        title={isNew ? 'Nuevo dependiente' : 'Editar dependiente'}
        subtitle="Los datos son 100 % ficticios para el entorno de demostración."
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditModal(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold text-black hover:bg-[#F4F5F7] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              {isNew ? 'Registrar' : 'Guardar cambios'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Cédula (10 dígitos)</label>
            <input
              value={form.cedula}
              onChange={(e) => setForm({ ...form, cedula: e.target.value })}
              placeholder="9900009001"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nombre completo</label>
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Nombre y apellido"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Correo</label>
            <input
              type="email"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              placeholder="usuario@demo-club.ec"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Teléfono</label>
            <input
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              placeholder="099-000-0000"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Distribuidor / Negocio</label>
            <select
              value={form.negocioId}
              onChange={(e) => setForm({ ...form, negocioId: e.target.value })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
            >
              {state.businesses.map((b) => (
                <option key={b.id} value={b.id}>{b.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Tienda asignada</label>
            <input
              value={form.tienda}
              onChange={(e) => setForm({ ...form, tienda: e.target.value })}
              placeholder="Sucursal o local"
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Tipo</label>
            <select
              value={form.tipo}
              onChange={(e) => setForm({ ...form, tipo: e.target.value as SegmentoDependiente })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
            >
              <option value="Dependiente">Dependiente</option>
              <option value="Subdistribuidor">Subdistribuidor</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Perfil (desde Maestros)</label>
            <select
              value={form.perfilId}
              onChange={(e) => setForm({ ...form, perfilId: e.target.value })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
            >
              {state.profiles.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </div>
        </div>
        {formError && <p className="text-[13px] font-semibold text-[#B91C1C] mt-3">{formError}</p>}
      </Modal>

      <BulkUploadModal
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        title="Carga masiva de dependientes"
        subtitle="Carga un archivo .csv o .xlsx o pega el texto. Solo se importarán las filas válidas."
        templateFilename="plantilla-dependientes"
        headers={DEPENDENT_BULK_HEADERS}
        sampleRows={DEPENDENT_SAMPLE_ROWS}
        columns={[
          { key: 'cedula', header: 'Cédula', render: (r) => <span className="tabular-nums">{r.cedula}</span> },
          { key: 'nombre', header: 'Nombre', render: (r) => r.nombre },
          { key: 'correo', header: 'Correo', render: (r) => r.correo },
          { key: 'tienda', header: 'Tienda', render: (r) => r.tienda },
        ]}
        validateRows={(rows) =>
          validateDependentRows(rows, new Set(state.dependents.map((d) => d.cedula)))
        }
        onImport={handleImportValidRows}
      />

      <ParticipantHistoryModal
        dependent={historyTarget}
        businessName={historyTarget ? bizName(historyTarget.negocioId) : ''}
        warranties={state.warranties}
        adjustments={state.adjustments}
        onClose={() => setHistoryTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(unlockTarget)}
        onClose={() => setUnlockTarget(null)}
        onConfirm={confirmUnlock}
        title="Desbloquear participante"
        description={
          unlockTarget
            ? `¿Confirmas desbloquear la cuenta de ${unlockTarget.nombre} (${unlockTarget.cedula})? La cuenta se bloqueó tras alcanzar el límite de ${state.settings.intentosFallidosBloqueo} intentos fallidos.`
            : ''
        }
        confirmLabel="Desbloquear cuenta"
      />

      {/* Modal Beneficios Individuales */}
      <Modal
        open={Boolean(benefitTarget)}
        onClose={() => setBenefitTarget(null)}
        title="Beneficios individuales"
        subtitle={benefitTarget ? `${benefitTarget.nombre} · ${benefitTarget.cedula}` : ''}
        footer={
          <>
            <button
              type="button"
              onClick={() => setBenefitTarget(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold text-black cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={saveIndividualBenefits}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar beneficios
            </button>
          </>
        }
      >
        <div className="space-y-2.5">
          {state.benefits.map((b) => {
            const checked = selectedBenefits.includes(b.id);
            return (
              <label
                key={b.id}
                className="flex items-start gap-3 p-3 rounded-[10px] border border-[#C7C9C8]/70 hover:bg-[#F4F5F7]/60 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setSelectedBenefits((prev) =>
                      checked ? prev.filter((id) => id !== b.id) : [...prev, b.id]
                    )
                  }
                  className="mt-1 w-4 h-4 accent-[#E30613]"
                />
                <div>
                  <p className="text-[14px] font-semibold text-black">{b.nombre}</p>
                  <p className="text-[12px] text-[#55585E]">{b.categoria} · Nivel mínimo: {b.nivelMinimo}</p>
                </div>
              </label>
            );
          })}
        </div>
      </Modal>

      {/* Confirmar activar / desactivar */}
      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggleEstado}
        title={
          toggleTarget?.estado === 'Activo'
            ? 'Desactivar participante'
            : 'Activar participante'
        }
        description={
          toggleTarget
            ? `¿Confirmas cambiar el estado de ${toggleTarget.nombre} a ${
                toggleTarget.estado === 'Activo' ? 'Inactivo' : 'Activo'
              }?`
            : ''
        }
        confirmLabel={toggleTarget?.estado === 'Activo' ? 'Desactivar' : 'Activar'}
        destructive={toggleTarget?.estado === 'Activo'}
      />
    </div>
  );
}
