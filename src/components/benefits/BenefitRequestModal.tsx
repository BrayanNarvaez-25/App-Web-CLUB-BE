import { BENEFIT_REQUEST_STATUSES } from '../../domain/masters';
import { BenefitRequest, BenefitRequestStatus } from '../../types';
import { Modal } from '../ui/Modal';

interface BenefitRequestModalProps {
  request: BenefitRequest | null;
  status: BenefitRequestStatus;
  comment: string;
  onStatusChange: (status: BenefitRequestStatus) => void;
  onCommentChange: (comment: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export function BenefitRequestModal({
  request,
  status,
  comment,
  onStatusChange,
  onCommentChange,
  onClose,
  onSave,
}: BenefitRequestModalProps) {
  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      title="Actualizar estado de solicitud"
      subtitle={request ? `${request.negocioNombre} · ${request.beneficioNombre}` : undefined}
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
            disabled={!comment.trim()}
            onClick={onSave}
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
            value={status}
            onChange={(e) => onStatusChange(e.target.value as BenefitRequestStatus)}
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
            onChange={(e) => onCommentChange(e.target.value)}
            placeholder="Indica el motivo o avance del cambio de estado..."
            className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]"
          />
        </div>
      </div>
    </Modal>
  );
}
