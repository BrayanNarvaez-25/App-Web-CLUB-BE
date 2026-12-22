import { TRIP_APPLICATION_STATUSES } from '../../domain/trips';
import { TripApplication, TripApplicationStatus } from '../../types';
import { Modal } from '../ui/Modal';

interface TripApplicationModalProps {
  application: TripApplication | null;
  status: TripApplicationStatus;
  comment: string;
  error: string;
  onStatusChange: (status: TripApplicationStatus) => void;
  onCommentChange: (comment: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export function TripApplicationModal({
  application,
  status,
  comment,
  error,
  onStatusChange,
  onCommentChange,
  onClose,
  onSave,
}: TripApplicationModalProps) {
  return (
    <Modal
      open={Boolean(application)}
      onClose={onClose}
      title="Gestionar postulación"
      subtitle={application ? `${application.negocioNombre} · ${application.destino}` : undefined}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onSave}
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
            value={status}
            onChange={(e) => onStatusChange(e.target.value as TripApplicationStatus)}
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
            onChange={(e) => onCommentChange(e.target.value)}
            placeholder="Agrega observaciones sobre la revisión o confirmación..."
            className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
          />
        </div>
        {error && <p className="text-[13px] font-semibold text-[#B91C1C]">{error}</p>}
      </div>
    </Modal>
  );
}
