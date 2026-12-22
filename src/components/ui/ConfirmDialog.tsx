import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmDisabled?: boolean;
  destructive?: boolean;
  children?: React.ReactNode;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirmar',
  confirmDisabled = false,
  destructive = true,
  children,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold text-black hover:bg-[#F4F5F7] transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={() => {
              onConfirm();
            }}
            className={`min-h-[44px] px-5 rounded-[8px] text-[16px] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              destructive
                ? 'bg-[#E30613] hover:bg-[#BC0510] text-white'
                : 'bg-[#FDB71A] hover:bg-[#e5a616] text-black'
            }`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-[8px] flex items-center justify-center shrink-0 ${
            destructive ? 'bg-[#B91C1C]/10 text-[#B91C1C]' : 'bg-[#FDB71A]/20 text-[#B45309]'
          }`}
        >
          <AlertTriangle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="text-[14px] text-[#55585E] leading-relaxed">
          <p className="text-black font-medium">{description}</p>
          {children && <div className="mt-3">{children}</div>}
        </div>
      </div>
    </Modal>
  );
}
