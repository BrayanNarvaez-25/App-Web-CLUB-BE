import { Edit3, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatNumber, NIVEL_LABELS } from '../constants';
import { useApp } from '../store/AppContext';
import { Business, NivelId, TipoNegocio } from '../types';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function NegociosModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [tipoFilter, setTipoFilter] = useState('Todos');
  const [nivelFilter, setNivelFilter] = useState('Todos');

  const [editBiz, setEditBiz] = useState<Business | null>(null);
  const [form, setForm] = useState({
    tipo: 'Distribuidor' as TipoNegocio,
    nivelId: 'oro' as NivelId,
    perfilId: 'perf-distribuidor',
    tiendas: 1,
  });

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState(
    state.businesses
      .slice(0, 4)
      .map((b) => `${b.id},${b.nivelId}`)
      .join('\n')
  );

  const enriched = useMemo(() => {
    return state.businesses
      .map((b) => {
        const deps = state.dependents.filter((d) => d.negocioId === b.id);
        const levelRule = state.levels.find((l) => l.nivelId === b.nivelId);
        const metaUnidades = levelRule?.metasPorTipo[b.tipo]?.unidadesAnio ?? b.metaAnualUnidades;
        const benefitsCount = state.benefits.filter(
          (ben) => ben.activo && ben.perfilesIds.includes(b.perfilId)
        ).length;
        return {
          ...b,
          dependientesCount: deps.length,
          metaSincronizada: metaUnidades,
          benefitsCount,
        };
      })
      .filter((b) => {
        if (tipoFilter !== 'Todos' && b.tipo !== tipoFilter) return false;
        if (nivelFilter !== 'Todos' && b.nivelId !== nivelFilter) return false;
        return true;
      });
  }, [state.businesses, state.dependents, state.levels, state.benefits, tipoFilter, nivelFilter]);

  const profileName = (id: string) => state.profiles.find((p) => p.id === id)?.nombre ?? id;

  const openEdit = (b: Business) => {
    if (!guardWrite('editar un negocio o nivel')) return;
    setEditBiz(b);
    setForm({
      tipo: b.tipo,
      nivelId: b.nivelId,
      perfilId: b.perfilId,
      tiendas: b.tiendas,
    });
  };

  const handleSave = () => {
    if (!editBiz) return;
    updateState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === editBiz.id
          ? {
              ...b,
              tipo: form.tipo,
              nivelId: form.nivelId,
              perfilId: form.perfilId,
              tiendas: Math.max(1, Number(form.tiendas) || 1),
            }
          : b
      ),
    }));
    addAudit(
      'Negocios y niveles',
      'Actualización nivel',
      `${editBiz.nombre} actualizado a ${form.tipo} · nivel ${NIVEL_LABELS[form.nivelId]}.`
    );
    showToast('exito', 'Negocio actualizado', `${editBiz.nombre} ahora es nivel ${NIVEL_LABELS[form.nivelId]}.`);
    setEditBiz(null);
  };

  const handleBulkUpdate = () => {
    const validNiveles = new Set(['bronce', 'plata', 'oro', 'diamante']);
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    let updated = 0;
    const mapUpdates = new Map<string, NivelId>();
    lines.forEach((line) => {
      const [id = '', lvl = ''] = line.split(',').map((s) => s.trim().toLowerCase());
      if (validNiveles.has(lvl) && state.businesses.some((b) => b.id.toLowerCase() === id)) {
        mapUpdates.set(id, lvl as NivelId);
        updated++;
      }
    });
    if (updated === 0) {
      showToast('advertencia', 'Sin coincidencias válidas', 'Usa el formato: id_negocio,nivel (bronce|plata|oro|diamante).');
      return;
    }
    updateState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) => {
        const nextNivel = mapUpdates.get(b.id.toLowerCase());
        return nextNivel ? { ...b, nivelId: nextNivel } : b;
      }),
    }));
    addAudit('Negocios y niveles', 'Carga masiva de niveles', `Actualizados ${updated} negocios vía CSV.`);
    showToast('exito', 'Niveles actualizados', `Se aplicó el cambio a ${updated} negocios.`);
    setBulkOpen(false);
  };

  type Row = (typeof enriched)[number];

  const columns: ColumnDef<Row>[] = [
    {
      key: 'nombre',
      header: 'Negocio',
      sortable: true,
      sortValue: (b) => b.nombre,
      csvValue: (b) => b.nombre,
      hideOnCard: true,
      render: (b) => (
        <div>
          <p className="font-semibold text-black">{b.nombre}</p>
          <p className="text-[12px] text-[#55585E]">{b.ciudad}, {b.provincia} · {b.id}</p>
        </div>
      ),
    },
    {
      key: 'tipo',
      header: 'Tipo',
      sortable: true,
      sortValue: (b) => b.tipo,
      csvValue: (b) => b.tipo,
      render: (b) => b.tipo,
    },
    {
      key: 'nivel',
      header: 'Nivel',
      sortable: true,
      sortValue: (b) => b.nivelId,
      csvValue: (b) => NIVEL_LABELS[b.nivelId],
      render: (b) => (
        <span className="font-bold text-black">{NIVEL_LABELS[b.nivelId]}</span>
      ),
    },
    {
      key: 'tiendas',
      header: 'Tiendas',
      align: 'right',
      sortable: true,
      sortValue: (b) => b.tiendas,
      csvValue: (b) => b.tiendas,
      render: (b) => b.tiendas,
    },
    {
      key: 'dependientes',
      header: 'Depend.',
      align: 'right',
      sortable: true,
      sortValue: (b) => b.dependientesCount,
      csvValue: (b) => b.dependientesCount,
      render: (b) => b.dependientesCount,
    },
    {
      key: 'puntos',
      header: 'Pts proyectados',
      align: 'right',
      sortable: true,
      sortValue: (b) => b.puntosProyectados,
      csvValue: (b) => b.puntosProyectados,
      render: (b) => <span className="font-bold">{formatNumber(b.puntosProyectados)}</span>,
    },
    {
      key: 'meta',
      header: 'Meta anual (u)',
      align: 'right',
      csvValue: (b) => b.metaSincronizada,
      render: (b) => <span className="text-[#55585E]">{formatNumber(b.metaSincronizada)}</span>,
    },
    {
      key: 'perfil',
      header: 'Perfil / Beneficios',
      csvValue: (b) => `${profileName(b.perfilId)} (${b.benefitsCount})`,
      render: (b) => (
        <div className="text-[13px]">
          <p className="text-black font-medium">{profileName(b.perfilId)}</p>
          <p className="text-[#55585E] text-[12px]">{b.benefitsCount} beneficios activos</p>
        </div>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      csvValue: (b) => b.estado,
      render: (b) => <StatusLabel label={b.estado} />,
    },
  ];

  return (
    <div className="space-y-5" data-tour="negocios-niveles">
      <PageHeader
        title="Negocios y niveles"
        meta={`Participantes · ${state.businesses.length} negocios`}
        description="Las metas anuales y beneficios se sincronizan automáticamente con los maestros de Segmentos, Niveles y Perfiles."
        actions={
          <button
            type="button"
            onClick={() => {
              if (!guardWrite('ejecutar carga masiva de niveles')) return;
              setBulkOpen(true);
            }}
            className="min-h-[44px] px-4 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Carga masiva de niveles</span>
          </button>
        }
      />

      {/* Resumen por nivel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {state.levels.map((lvl) => {
          const count = state.businesses.filter((b) => b.nivelId === lvl.nivelId).length;
          return (
            <div key={lvl.nivelId} className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-4 shadow-sm">
              <p className="text-[12px] font-bold text-[#55585E]">{lvl.nombre}</p>
              <p className="font-display text-[32px] font-extrabold text-black tabular-nums leading-tight mt-1">
                {count}
              </p>
              <p className="text-[12px] text-[#55585E] tabular-nums mt-1">
                Meta base: {formatNumber(lvl.metasPorTipo.Distribuidor.unidadesAnio)} u/año ·{' '}
                {lvl.metasPorTipo.Distribuidor.porcentajeRegistroMin}% reg.
              </p>
            </div>
          );
        })}
      </div>

      <DataTable
        data={enriched}
        columns={columns}
        searchPlaceholder="Buscar negocio, ciudad o provincia..."
        searchKeys={(b) => `${b.nombre} ${b.ciudad} ${b.provincia} ${b.id}`}
        csvFilename="negocios-niveles.csv"
        onExportCsv={() => addAudit('Negocios y niveles', 'Exportar CSV', `Exportados ${enriched.length} negocios.`)}
        cardTitle={(b) => b.nombre}
        cardSubtitle={(b) => `${b.ciudad}, ${b.provincia} · ${b.tipo}`}
        filterSlot={
          <>
            <select
              aria-label="Filtrar por tipo de negocio"
              value={tipoFilter}
              onChange={(e) => setTipoFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black"
            >
              <option value="Todos">Todos los tipos</option>
              <option value="Distribuidor">Distribuidor</option>
              <option value="Mayorista">Mayorista</option>
              <option value="Detallista">Detallista</option>
            </select>
            <select
              aria-label="Filtrar por nivel"
              value={nivelFilter}
              onChange={(e) => setNivelFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black"
            >
              <option value="Todos">Todos los niveles</option>
              {state.levels.map((l) => (
                <option key={l.nivelId} value={l.nivelId}>{l.nombre}</option>
              ))}
            </select>
          </>
        }
        rowActions={(b) => (
          <button
            type="button"
            onClick={() => openEdit(b)}
            className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Editar</span>
          </button>
        )}
      />

      {/* Modal edición negocio */}
      <Modal
        open={Boolean(editBiz)}
        onClose={() => setEditBiz(null)}
        title={`Editar negocio · ${editBiz?.nombre ?? ''}`}
        subtitle="Cambiar el nivel ajusta la meta anual proyectada desde el maestro de niveles."
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditBiz(null)}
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Tipo de negocio</label>
            <select
              value={form.tipo}
              onChange={(e) => setForm({ ...form, tipo: e.target.value as TipoNegocio })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
            >
              <option value="Distribuidor">Distribuidor</option>
              <option value="Mayorista">Mayorista</option>
              <option value="Detallista">Detallista</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nivel</label>
            <select
              value={form.nivelId}
              onChange={(e) => setForm({ ...form, nivelId: e.target.value as NivelId })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px]"
            >
              {state.levels.map((l) => (
                <option key={l.nivelId} value={l.nivelId}>{l.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Perfil asignado</label>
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
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Cantidad de tiendas</label>
            <input
              type="number"
              min={1}
              value={form.tiendas}
              onChange={(e) => setForm({ ...form, tiendas: Number(e.target.value) })}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
            />
          </div>
        </div>
      </Modal>

      {/* Modal carga masiva de niveles */}
      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title="Carga masiva de niveles"
        subtitle="Formato: id_negocio,nivel (valores permitidos: bronce, plata, oro, diamante)"
        footer={
          <>
            <button
              type="button"
              onClick={() => setBulkOpen(false)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleBulkUpdate}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Aplicar niveles
            </button>
          </>
        }
      >
        <textarea
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          rows={6}
          className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
        />
        <p className="text-[12px] text-[#55585E] mt-2">
          Nota: el nivel no baja automáticamente por resultados del mes; solo cambia mediante actualización explícita.
        </p>
      </Modal>
    </div>
  );
}
