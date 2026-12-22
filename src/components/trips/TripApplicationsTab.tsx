import { ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import { canConfirmTripApplication, TRIP_APPLICATION_STATUSES } from '../../domain/trips';
import { useApp } from '../../store/AppContext';
import { TripApplication, TripApplicationStatus } from '../../types';
import { ColumnDef, DataTable } from '../ui/DataTable';
import { StatusLabel } from '../ui/StatusLabel';
import { DestinationQuotasSection } from './DestinationQuotasSection';
import { TripApplicationModal } from './TripApplicationModal';

export function TripApplicationsTab() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [editingApp, setEditingApp] = useState<TripApplication | null>(null);
  const [nextStatus, setNextStatus] = useState<TripApplicationStatus>('Postulada');
  const [comment, setComment] = useState('');
  const [appError, setAppError] = useState('');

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

  const columns: ColumnDef<TripApplication>[] = [
    { key: 'cliente', header: 'Cliente', sortable: true, sortValue: (a) => a.negocioNombre, csvValue: (a) => a.negocioNombre, render: (a) => <span className="font-semibold text-black">{a.negocioNombre}</span> },
    { key: 'destino', header: 'Destino', sortable: true, sortValue: (a) => a.destino, csvValue: (a) => a.destino, render: (a) => <span className="text-[#55585E]">{a.destino}</span> },
    { key: 'fecha', header: 'Fecha', sortable: true, sortValue: (a) => a.fecha, csvValue: (a) => a.fecha, render: (a) => <span className="tabular-nums text-[#55585E]">{a.fecha}</span> },
    { key: 'estado', header: 'Estado', sortable: true, sortValue: (a) => a.estado, csvValue: (a) => a.estado, render: (a) => <StatusLabel label={a.estado} /> },
    { key: 'comentario', header: 'Comentario', csvValue: (a) => a.comentario, render: (a) => <span className="text-[12px] text-[#55585E]">{a.comentario}</span> },
  ];

  return (
    <div className="space-y-5">
      <DestinationQuotasSection />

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

      <TripApplicationModal
        application={editingApp}
        status={nextStatus}
        comment={comment}
        error={appError}
        onStatusChange={(st) => {
          setNextStatus(st);
          setAppError('');
        }}
        onCommentChange={setComment}
        onClose={() => setEditingApp(null)}
        onSave={handleSaveApp}
      />
    </div>
  );
}
