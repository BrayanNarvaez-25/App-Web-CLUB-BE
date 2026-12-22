import { Ban, CheckCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';
import { formatNumber } from '../constants';
import {
  isValidVoidReason,
  MIN_VOID_REASON_LENGTH,
  voidWarrantyAction,
} from '../domain/tripsWarranties';
import { useApp } from '../store/AppContext';
import { Maintenance, Warranty } from '../types';

export function GarantiasModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [tab, setTab] = useState<'garantias' | 'mantenimientos'>('garantias');
  const [distFilter, setDistFilter] = useState('Todos');
  const [tipoFilter, setTipoFilter] = useState('Todos');
  const [estadoFilter, setEstadoFilter] = useState('Todos');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const [voidTarget, setVoidTarget] = useState<Warranty | null>(null);
  const [motivo, setMotivo] = useState('');

  const enRevisionCount = useMemo(
    () => state.warranties.filter((w) => w.estado === 'En revisión').length,
    [state.warranties]
  );

  const warrantiesFiltered = useMemo(() => {
    return state.warranties.filter((w) => {
      if (distFilter !== 'Todos' && w.negocioId !== distFilter) return false;
      if (tipoFilter !== 'Todos' && w.tipoBateria !== tipoFilter) return false;
      if (estadoFilter !== 'Todos' && w.estado !== estadoFilter) return false;
      if (desde && w.fecha < desde) return false;
      if (hasta && w.fecha > hasta) return false;
      return true;
    });
  }, [state.warranties, distFilter, tipoFilter, estadoFilter, desde, hasta]);

  const maintFiltered = useMemo(() => {
    return state.maintenances.filter((m) => {
      if (distFilter !== 'Todos' && m.negocioId !== distFilter) return false;
      if (tipoFilter !== 'Todos' && m.tipoBateria !== tipoFilter) return false;
      if (desde && m.fecha < desde) return false;
      if (hasta && m.fecha > hasta) return false;
      return true;
    });
  }, [state.maintenances, distFilter, tipoFilter, desde, hasta]);

  const confirmVoid = () => {
    if (!voidTarget || !isValidVoidReason(motivo)) return;
    const result = voidWarrantyAction(state.warranties, state.dependents, voidTarget.id, motivo);
    if (!result.ok) {
      showToast('error', 'No se pudo anular', result.error);
      return;
    }
    updateState((prev) => {
      const next = voidWarrantyAction(prev.warranties, prev.dependents, voidTarget.id, motivo);
      return next.ok ? { ...prev, warranties: next.warranties, dependents: next.dependents } : prev;
    });
    addAudit(
      'Garantías y mantenimientos',
      'Anulación de garantía',
      `Anulada ${voidTarget.codigo} (${voidTarget.serieBateria}): estado previo "${voidTarget.estado}" -> nuevo "Anulada", serie liberada para nueva activación. Revertidos ${result.revertedPoints} pts a ${voidTarget.dependienteNombre} (saldo ${result.prevSaldo} -> ${result.nextSaldo}). Motivo: ${motivo.trim()}`
    );
    showToast(
      'advertencia',
      `Garantía ${voidTarget.codigo} anulada`,
      `Se revirtieron ${result.revertedPoints} pts y la serie ${voidTarget.serieBateria} quedó liberada.`
    );
    setMotivo('');
    setVoidTarget(null);
  };

  const approveWarranty = (w: Warranty) => {
    if (!guardWrite('aprobar una garantía')) return;
    updateState((prev) => ({
      ...prev,
      warranties: prev.warranties.map((item) =>
        item.id === w.id ? { ...item, estado: 'Vigente' } : item
      ),
    }));
    addAudit('Garantías y mantenimientos', 'Validación', `Garantía ${w.codigo} marcada como Vigente.`);
    showToast('exito', 'Garantía validada', `${w.codigo} ahora está Vigente.`);
  };

  const warrantyCols: ColumnDef<Warranty>[] = [
    {
      key: 'codigo',
      header: 'Código',
      sortable: true,
      sortValue: (w) => w.codigo,
      csvValue: (w) => w.codigo,
      render: (w) => <span className="font-bold tabular-nums">{w.codigo}</span>,
    },
    {
      key: 'fecha',
      header: 'Fecha',
      sortable: true,
      sortValue: (w) => w.fecha,
      csvValue: (w) => w.fecha,
      render: (w) => <span className="tabular-nums text-[#55585E]">{w.fecha}</span>,
    },
    {
      key: 'serie',
      header: 'Serie / Tipo',
      csvValue: (w) => `${w.serieBateria} (${w.tipoBateria}) - ${w.serieEstado ?? (w.estado === 'Anulada' ? 'Liberada' : 'Registrada')}`,
      render: (w) => {
        const serieEstado = w.serieEstado ?? (w.estado === 'Anulada' ? 'Liberada' : 'Registrada');
        return (
          <div>
            <p className="font-semibold text-black tabular-nums">{w.serieBateria}</p>
            <p className="text-[12px] text-[#55585E]">
              Línea {w.tipoBateria} ·{' '}
              <span className={serieEstado === 'Liberada' ? 'font-semibold text-[#1D4ED8]' : ''}>
                {serieEstado === 'Liberada' ? 'Serie liberada' : 'Registrada'}
              </span>
            </p>
          </div>
        );
      },
    },
    {
      key: 'participante',
      header: 'Participante / Negocio',
      csvValue: (w) => `${w.dependienteNombre} - ${w.negocioNombre}`,
      hideOnCard: true,
      render: (w) => (
        <div>
          <p className="font-medium text-black">{w.dependienteNombre}</p>
          <p className="text-[12px] text-[#55585E]">{w.negocioNombre}</p>
        </div>
      ),
    },
    {
      key: 'puntos',
      header: 'Puntos',
      align: 'right',
      sortable: true,
      sortValue: (w) => w.puntosOtorgados,
      csvValue: (w) => w.puntosOtorgados,
      render: (w) => (
        <span className={`font-bold ${w.estado === 'Anulada' ? 'line-through text-[#55585E]' : 'text-black'}`}>
          {formatNumber(w.puntosOtorgados)}
        </span>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      csvValue: (w) => w.estado,
      render: (w) => <StatusLabel label={w.estado} />,
    },
  ];

  const maintCols: ColumnDef<Maintenance>[] = [
    {
      key: 'codigo',
      header: 'Código',
      sortable: true,
      sortValue: (m) => m.codigo,
      csvValue: (m) => m.codigo,
      render: (m) => <span className="font-bold tabular-nums">{m.codigo}</span>,
    },
    {
      key: 'fecha',
      header: 'Fecha',
      sortable: true,
      sortValue: (m) => m.fecha,
      csvValue: (m) => m.fecha,
      render: (m) => <span className="tabular-nums text-[#55585E]">{m.fecha}</span>,
    },
    {
      key: 'serie',
      header: 'Serie / Tipo',
      csvValue: (m) => `${m.serieBateria} (${m.tipoBateria})`,
      render: (m) => (
        <div>
          <p className="font-semibold text-black tabular-nums">{m.serieBateria}</p>
          <p className="text-[12px] text-[#55585E]">Línea {m.tipoBateria}</p>
        </div>
      ),
    },
    {
      key: 'negocio',
      header: 'Participante / Negocio',
      csvValue: (m) => `${m.dependienteNombre} - ${m.negocioNombre}`,
      hideOnCard: true,
      render: (m) => (
        <div>
          <p className="font-medium text-black">{m.dependienteNombre}</p>
          <p className="text-[12px] text-[#55585E]">{m.negocioNombre}</p>
        </div>
      ),
    },
    {
      key: 'servicio',
      header: 'Servicio',
      csvValue: (m) => m.tipoServicio,
      render: (m) => m.tipoServicio,
    },
    {
      key: 'resultado',
      header: 'Resultado',
      csvValue: (m) => m.resultado,
      render: (m) => <StatusLabel label={m.resultado} />,
    },
  ];

  const filters = (
    <>
      <select
        aria-label="Filtrar por distribuidor"
        value={distFilter}
        onChange={(e) => setDistFilter(e.target.value)}
        className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black max-w-[190px]"
      >
        <option value="Todos">Todos los negocios</option>
        {state.businesses.map((b) => (
          <option key={b.id} value={b.id}>{b.nombre}</option>
        ))}
      </select>
      <select
        aria-label="Filtrar por tipo de batería"
        value={tipoFilter}
        onChange={(e) => setTipoFilter(e.target.value)}
        className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] text-black"
      >
        <option value="Todos">Toda línea</option>
        {state.batteryRules.map((b) => (
          <option key={b.codigo} value={b.codigo}>{b.codigo}</option>
        ))}
      </select>
      <input
        type="date"
        aria-label="Fecha desde"
        value={desde}
        onChange={(e) => setDesde(e.target.value)}
        className="min-h-[44px] px-2.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px] text-black"
      />
      <input
        type="date"
        aria-label="Fecha hasta"
        value={hasta}
        onChange={(e) => setHasta(e.target.value)}
        className="min-h-[44px] px-2.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px] text-black"
      />
    </>
  );

  const warrantyFilters = (
    <>
      <select
        aria-label="Filtrar por estado de garantía"
        value={estadoFilter}
        onChange={(e) => setEstadoFilter(e.target.value)}
        className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-medium text-black"
      >
        <option value="Todos">Todos los estados</option>
        <option value="En revisión">En revisión ({enRevisionCount})</option>
        <option value="Vigente">Vigente</option>
        <option value="Anulada">Anulada</option>
      </select>
      {filters}
    </>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Garantías y mantenimientos"
        meta={`Operación · ${state.warranties.length} garantías · ${state.maintenances.length} mantenimientos`}
        description="Consulta por distribuidor, tipo de batería y rango de fechas. Anular una garantía revierte automáticamente sus puntos."
      />

      {/* Pestañas */}
      <div className="inline-flex p-1 rounded-[10px] bg-white border border-[#C7C9C8]/70 gap-1">
        <button
          type="button"
          onClick={() => setTab('garantias')}
          className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-bold transition-colors cursor-pointer ${
            tab === 'garantias' ? 'bg-black text-white' : 'text-[#55585E] hover:text-black'
          }`}
        >
          Garantías ({state.warranties.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('mantenimientos')}
          className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-bold transition-colors cursor-pointer ${
            tab === 'mantenimientos' ? 'bg-black text-white' : 'text-[#55585E] hover:text-black'
          }`}
        >
          Mantenimientos ({state.maintenances.length})
        </button>
      </div>

      {tab === 'garantias' ? (
        <div data-tour="garantias-tabla">
          <DataTable
            data={warrantiesFiltered}
            columns={warrantyCols}
            searchPlaceholder="Buscar por código, serie, participante o estado..."
            searchKeys={(w) => `${w.codigo} ${w.serieBateria} ${w.dependienteNombre} ${w.negocioNombre} ${w.estado}`}
            csvFilename="garantias-club-energia.csv"
            onExportCsv={() => addAudit('Garantías y mantenimientos', 'Exportar CSV', `Exportadas ${warrantiesFiltered.length} garantías.`)}
            filterSlot={warrantyFilters}
            cardTitle={(w) => w.codigo}
            cardSubtitle={(w) => `${w.dependienteNombre} · ${w.negocioNombre}`}
            rowActions={(w) => (
              <>
                {w.estado === 'En revisión' && (
                  <button
                    type="button"
                    onClick={() => approveWarranty(w)}
                    className="min-h-[36px] px-2.5 rounded-[8px] bg-[#15803D]/10 text-[#15803D] hover:bg-[#15803D]/20 text-[13px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Validar</span>
                  </button>
                )}
                {w.estado !== 'Anulada' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!guardWrite('anular una garantía')) return;
                      setMotivo('');
                      setVoidTarget(w);
                    }}
                    className="min-h-[36px] px-2.5 rounded-[8px] border border-[#B91C1C]/40 text-[#B91C1C] hover:bg-[#B91C1C]/10 text-[13px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Anular</span>
                  </button>
                )}
              </>
            )}
          />
        </div>
      ) : (
        <DataTable
          data={maintFiltered}
          columns={maintCols}
          searchPlaceholder="Buscar por código, serie o participante..."
          searchKeys={(m) => `${m.codigo} ${m.serieBateria} ${m.dependienteNombre} ${m.negocioNombre}`}
          csvFilename="mantenimientos-club-energia.csv"
          onExportCsv={() => addAudit('Garantías y mantenimientos', 'Exportar CSV', `Exportados ${maintFiltered.length} mantenimientos.`)}
          filterSlot={filters}
          cardTitle={(m) => m.codigo}
          cardSubtitle={(m) => `${m.dependienteNombre} · ${m.tipoServicio}`}
        />
      )}

      <ConfirmDialog
        open={Boolean(voidTarget)}
        onClose={() => {
          setMotivo('');
          setVoidTarget(null);
        }}
        onConfirm={confirmVoid}
        confirmDisabled={!isValidVoidReason(motivo)}
        title={`Anular garantía ${voidTarget?.codigo ?? ''}`}
        description={
          voidTarget
            ? `Esta acción marcará la garantía como Anulada, revertirá ${voidTarget.puntosOtorgados} pts del saldo de ${voidTarget.dependienteNombre} y liberará la serie ${voidTarget.serieBateria} para una nueva activación.`
            : ''
        }
        confirmLabel="Anular y revertir puntos"
      >
        <div>
          <label className="block text-[12px] font-semibold text-black mb-1">
            Motivo de anulación (mínimo {MIN_VOID_REASON_LENGTH} caracteres)
          </label>
          <textarea
            rows={3}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ej.: Serie duplicada o inconsistente detectada en verificación técnica..."
            className="w-full p-2.5 rounded-[8px] border border-[#C7C9C8] text-[13px] text-black placeholder:text-[#878A8F]"
          />
          <p className="text-[11px] text-[#55585E] mt-1 tabular-nums">
            {motivo.trim().length} / {MIN_VOID_REASON_LENGTH} caracteres mínimos
          </p>
        </div>
      </ConfirmDialog>
    </div>
  );
}
