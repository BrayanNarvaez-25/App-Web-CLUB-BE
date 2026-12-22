import { ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import { BENEFIT_REQUEST_STATUSES } from '../../domain/masters';
import { useApp } from '../../store/AppContext';
import { BenefitRequest, BenefitRequestStatus } from '../../types';
import { ColumnDef, DataTable } from '../ui/DataTable';
import { Modal } from '../ui/Modal';
import { StatusLabel } from '../ui/StatusLabel';

export function BenefitRequestsTab() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [editing, setEditing] = useState<BenefitRequest | null>(null);
  const [nextStatus, setNextStatus] = useState<BenefitRequestStatus>('En evaluación');
  const [comment, setComment] = useState('');

  const filtered =
    statusFilter === 'Todos'
      ? state.benefitRequests
      : state.benefitRequests.filter((r) => r.estado === statusFilter);

  const openManage = (req: BenefitRequest) => {
    if (!guardWrite('actualizar el estado de una solicitud')) return;
    setEditing(req);
    setNextStatus(req.estado);
    setComment('');
  };

  const handleSave = () => {
    if (!editing || !comment.trim()) return;
    const prevStatus = editing.estado;
    updateState((prev) => ({
      ...prev,
      benefitRequests: prev.benefitRequests.map((r) =>
        r.id === editing.id ? { ...r, estado: nextStatus, comentario: comment.trim() } : r
      ),
    }));
    addAudit(
      'Maestros · Beneficios',
      'Cambio estado solicitud',
      `Solicitud ${editing.id} (${editing.negocioNombre} - ${editing.beneficioNombre}): estado previo "${prevStatus}" -> nuevo "${nextStatus}". Comentario: ${comment.trim()}`
    );
    showToast('exito', 'Solicitud actualizada', `${editing.negocioNombre}: ${nextStatus}`);
    setEditing(null);
  };

  const columns: ColumnDef<BenefitRequest>[] = [
    {
      key: 'negocio',
      header: 'Negocio',
      sortable: true,
      sortValue: (r) => r.negocioNombre,
      csvValue: (r) => r.negocioNombre,
      render: (r) => <span className="font-semibold text-black">{r.negocioNombre}</span>,
    },
    {
      key: 'beneficio',
      header: 'Beneficio',
      sortable: true,
      sortValue: (r) => r.beneficioNombre,
      csvValue: (r) => r.beneficioNombre,
      render: (r) => <span className="font-medium text-black">{r.beneficioNombre}</span>,
    },
    {
      key: 'fecha',
      header: 'Fecha',
      sortable: true,
      sortValue: (r) => r.fecha,
      csvValue: (r) => r.fecha,
      render: (r) => <span className="tabular-nums text-[#55585E]">{r.fecha}</span>,
    },
    {
      key: 'estado',
      header: 'Estado',
      sortable: true,
      sortValue: (r) => r.estado,
      csvValue: (r) => r.estado,
      render: (r) => <StatusLabel label={r.estado} />,
    },
    {
      key: 'comentario',
      header: 'Último comentario',
      csvValue: (r) => r.comentario,
      render: (r) => <span className="text-[12px] text-[#55585E]">{r.comentario}</span>,
    },
  ];

  return (
    <>
      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Buscar por negocio o beneficio..."
        searchKeys={(r) => `${r.negocioNombre} ${r.beneficioNombre} ${r.estado}`}
        csvFilename="solicitudes-beneficios.csv"
        filterSlot={
          <select
            aria-label="Filtrar solicitudes por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px]"
          >
            <option value="Todos">Todos los estados</option>
            {BENEFIT_REQUEST_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        }
        cardTitle={(r) => r.negocioNombre}
        cardSubtitle={(r) => `${r.beneficioNombre} · ${r.fecha}`}
        rowActions={(r) => (
          <button
            type="button"
            onClick={() => openManage(r)}
            className="min-h-[38px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" strokeWidth={1.75} />
            <span>Gestionar</span>
          </button>
        )}
        cardActions={(r) => (
          <button
            type="button"
            onClick={() => openManage(r)}
            className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" strokeWidth={1.75} />
            <span>Gestionar</span>
          </button>
        )}
      />

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Actualizar estado de solicitud"
        subtitle={editing ? `${editing.negocioNombre} · ${editing.beneficioNombre}` : undefined}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!comment.trim()}
              onClick={handleSave}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] disabled:opacity-40 text-white text-[16px] font-semibold cursor-pointer"
            >
              Guardar estado
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nuevo estado</label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as BenefitRequestStatus)}
              className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]"
            >
              {BENEFIT_REQUEST_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">
              Comentario obligatorio
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Indica el motivo o avance del cambio de estado..."
              className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
            />
          </div>
        </div>
      </Modal>
    </>
  );
}
