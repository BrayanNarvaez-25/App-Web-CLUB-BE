import { X } from 'lucide-react';
import { useState } from 'react';
import { validateAnnulReason } from '../../domain/benefitsRules';
import type { Ejecucion } from '../../types/benefitsContract';

interface AnularEjecucionModalProps {
  execution: Ejecucion;
  onConfirm: (motivo: string) => void;
  onClose: () => void;
}

export function AnularEjecucionModal({
  execution,
  onConfirm,
  onClose,
}: AnularEjecucionModalProps) {
  const [motivo, setMotivo] = useState('');
  const error = validateAnnulReason(motivo);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md space-y-4 rounded-[12px] border border-[#C7C9C8] bg-white p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-[22px] font-bold text-black">Anular ejecución</h3>
            <p className="text-[13px] text-[#55585E]">
              USD {execution.monto.toLocaleString('es-EC')} volverán al saldo del cliente.
            </p>
          </div>
          <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-[8px] text-[#55585E] hover:bg-[#F4F5F7]" aria-label="Cerrar">
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <p className="rounded-[8px] bg-[#F4F5F7] p-3 text-[13px] text-black">
          {execution.descripcion}
        </p>

        <div>
          <label className="mb-1 block text-[13px] font-semibold text-black">
            Motivo de anulación (obligatorio, mínimo 10 caracteres)
          </label>
          <textarea
            rows={3}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Describe el motivo de la anulación..."
            className="w-full rounded-[8px] border border-[#C7C9C8] p-3 text-[14px]"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] px-4 text-[14px] font-semibold cursor-pointer">
            Cancelar
          </button>
          <button
            type="button"
            disabled={Boolean(error)}
            onClick={() => onConfirm(motivo)}
            className="min-h-[44px] rounded-[8px] bg-[#B91C1C] px-5 text-[14px] font-semibold text-white disabled:opacity-40 cursor-pointer"
          >
            Confirmar anulación
          </button>
        </div>
      </div>
    </div>
  );
}
