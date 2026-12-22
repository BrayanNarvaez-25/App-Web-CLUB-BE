import { ClipboardCheck, Edit3, Users } from 'lucide-react';
import { useState } from 'react';
import {
  canConfirmTripApplication,
  canUpdateDestinationQuota,
  countConfirmedByDestination,
  TRIP_APPLICATION_STATUSES,
} from '../../domain/tripsWarranties';
import { useApp } from '../../store/AppContext';
import { TripApplication, TripApplicationStatus } from '../../types';
import { ColumnDef, DataTable } from '../ui/DataTable';
import { Modal } from '../ui/Modal';
import { StatusLabel } from '../ui/StatusLabel';

export function TripApplicationsTab() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [editingApp, setEditingApp] = useState<TripApplication | null>(null);
  const [nextStatus, setNextStatus] = useState<TripApplicationStatus>('Postulada');
  const [comment, setComment] = useState('');
  const [appError, setAppError] = useState('');

  const [editingQuota, setEditingQuota] = useState<{ destino: string; cupo: number } | null>(null);
  const [quotaError, setQuotaError] = useState('');

  const filtered =
    statusFilter === 'Todos'
      ? state.tripApplications
      : state.tripApplications.filter((a) => a.estado === statusFilter);

  const openManage = (app: TripApplication) => {
    if (!guardWrite('gestionar una postulación de viaje')) return;
    setEditingApp(app);
    setNextStatus(app.estado);
    setComment(app.comentario);
    setAppError('');
  };

  const handleSaveApp = () => {
    if (!editingApp) return;
    if (nextStatus === 'Confirmada') {
      const check = canConfirmTripApplication(
        state.tripApplications,
        state.tripQuotas,
        editingApp.id
      );
      if (!check.ok) {
        setAppError(check.error ?? 'Cupo completo para este destino.');
        return;
      }
    }
    const prevStatus = editingApp.estado;
    updateState((prev) => ({
      ...prev,
      tripApplications: prev.tripApplications.map((a) =>
        a.id === editingApp.id
          ? { ...a, estado: nextStatus, comentario: comment.trim() || a.comentario }
          : a
      ),
    }));
    addAudit(
      'Viajes',
      'Cambio estado postulación',
      `${editingApp.negocioNombre} (${editingApp.destino}): estado previo "${prevStatus}" -> nuevo "${nextStatus}". Comentario: ${comment.trim() || 'Sin comentario'}`
    );
    showToast('exito', 'Postulación actualizada', `${editingApp.negocioNombre}: ${nextStatus}`);
    setEditingApp(null);
  };

  const handleSaveQuota = () => {
    if (!editingQuota) return;
    const check = canUpdateDestinationQuota(
      state.tripApplications,
      editingQuota.destino,
      editingQuota.cupo
    );
    if (!check.ok) {
      setQuotaError(check.error ?? 'Cupo inválido.');
      return;
    }
    const prevQuota =
      state.tripQuotas.find((q) => q.destino === editingQuota.destino)?.cupoMaximo ?? 0;
    updateState((prev) => ({
      ...prev,
      tripQuotas: prev.tripQuotas.map((q) =>
        q.destino === editingQuota.destino ? { ...q, cupoMaximo: editingQuota.cupo } : q
      ),
    }));
    addAudit(
      'Viajes',
      'Edición cupo por destino',
      `${editingQuota.destino}: cupo previo ${prevQuota} -> nuevo ${editingQuota.cupo}.`
    );
    showToast('exito', 'Cupo actualizado', `${editingQuota.destino}: ${editingQuota.cupo} cupos`);
    setEditingQuota(null);
  };

  const columns: ColumnDef<TripApplication>[] = [
    {
      key: 'cliente',
      header: 'Cliente',
      sortable: true,
      sortValue: (a) => a.negocioNombre,
      csvValue: (a) => a.negocioNombre,
      render: (a) => <span className="font-semibold text-black">{a.negocioNombre}</span>,
    },
    {
      key: 'destino',
      header: 'Destino',
      sortable: true,
      sortValue: (a) => a.destino,
      csvValue: (a) => a.destino,
      render: (a) => <span className="text-[#55585E]">{a.destino}</span>,
    },
    {
      key: 'fecha',
      header: 'Fecha',
      sortable: true,
      sortValue: (a) => a.fecha,
      csvValue: (a) => a.fecha,
      render: (a) => <span className="tabular-nums text-[#55585E]">{a.fecha}</span>,
    },
    {
      key: 'estado',
      header: 'Estado',
      sortable: true,
      sortValue: (a) => a.estado,
      csvValue: (a) => a.estado,
      render: (a) => <StatusLabel label={a.estado} />,
    },
    {
      key: 'comentario',
      header: 'Comentario',
      csvValue: (a) => a.comentario,
      render: (a) => <span className="text-[12px] text-[#55585E]">{a.comentario}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {state.tripQuotas.map((q) => {
          const occupied = countConfirmedByDestination(state.tripApplications, q.destino);
          const full = occupied >= q.cupoMaximo;
          return (
            <div
              key={q.destino}
              className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-4 shadow-sm flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-[12px] font-bold text-[#55585E]">Cupos confirmados</p>
                <h3 className="font-display text-[20px] font-bold text-black leading-tight mt-0.5">
                  {q.destino}
                </h3>
                <p
                  className={`text-[13px] font-bold mt-1 tabular-nums inline-flex items-center gap-1.5 ${
                    full ? 'text-[#B91C1C]' : 'text-[#15803D]'
                  }`}
                >
                  <Users className="w-4 h-4" strokeWidth={1.75} />
                  <span>
                    {occupied} / {q.cupoMaximo} ocupados {full ? '(Cupo lleno)' : ''}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!guardWrite('editar cupos por destino')) return;
                  setQuotaError('');
                  setEditingQuota({ destino: q.destino, cupo: q.cupoMaximo });
                }}
                className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Cupo</span>
              </button>
            </div>
          );
        })}
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Buscar postulación por cliente o destino..."
        searchKeys={(a) => `${a.negocioNombre} ${a.destino} ${a.estado}`}
        csvFilename="postulaciones-viajes.csv"
        filterSlot={
          <select
            aria-label="Filtrar postulaciones por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px]"
          >
            <option value="Todos">Todos los estados</option>
            {TRIP_APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        }
        cardTitle={(a) => a.negocioNombre}
        cardSubtitle={(a) => `${a.destino} · ${a.fecha}`}
        rowActions={(a) => (
          <button
            type="button"
            onClick={() => openManage(a)}
            className="min-h-[38px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" strokeWidth={1.75} />
            <span>Gestionar</span>
          </button>
        )}
      />

      <Modal
        open={Boolean(editingApp)}
        onClose={() => setEditingApp(null)}
        title="Gestionar postulación"
        subtitle={editingApp ? `${editingApp.negocioNombre} · ${editingApp.destino}` : undefined}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingApp(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveApp}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Estado</label>
            <select
              value={nextStatus}
              onChange={(e) => {
                setNextStatus(e.target.value as TripApplicationStatus);
                setAppError('');
              }}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
            >
              {TRIP_APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Comentario</label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Agrega observaciones sobre la revisión o confirmación..."
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
          {appError && <p className="text-[13px] font-semibold text-[#B91C1C]">{appError}</p>}
        </div>
      </Modal>

      <Modal
        open={Boolean(editingQuota)}
        onClose={() => setEditingQuota(null)}
        title="Editar cupo máximo"
        subtitle={editingQuota?.destino}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingQuota(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveQuota}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar cupo
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block text-[13px] font-semibold text-black">
            Cupo máximo de clientes confirmados
          </label>
          <input
            type="number"
            min={1}
            value={editingQuota?.cupo ?? 1}
            onChange={(e) => {
              setQuotaError('');
              if (editingQuota) {
                setEditingQuota({ ...editingQuota, cupo: Number(e.target.value) });
              }
            }}
            className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px] tabular-nums"
          />
          {quotaError && <p className="text-[13px] font-semibold text-[#B91C1C]">{quotaError}</p>}
        </div>
      </Modal>
    </div>
  );
}
