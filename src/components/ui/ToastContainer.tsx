import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../../store/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-[70] flex flex-col gap-2 sm:w-96 pointer-events-none"
      aria-live="polite"
      aria-label="Avisos del sistema"
    >
      {toasts.map((t) => {
        const cfg = {
          exito: { icon: CheckCircle2, accent: 'text-[#15803D]', border: 'border-[#15803D]/30' },
          error: { icon: XCircle, accent: 'text-[#B91C1C]', border: 'border-[#B91C1C]/30' },
          advertencia: { icon: AlertTriangle, accent: 'text-[#B45309]', border: 'border-[#B45309]/30' },
          info: { icon: Info, accent: 'text-[#1D4ED8]', border: 'border-[#1D4ED8]/30' },
        }[t.tipo];
        const Icon = cfg.icon;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto bg-white border ${cfg.border} rounded-[14px] shadow-lg px-4 py-3 flex items-start gap-3`}
          >
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${cfg.accent}`} strokeWidth={1.75} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-black leading-snug">{t.titulo}</p>
              {t.detalle && <p className="text-[13px] text-[#55585E] mt-0.5 leading-snug">{t.detalle}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Cerrar aviso"
              className="w-8 h-8 -mr-1 -mt-1 rounded-[8px] flex items-center justify-center text-[#55585E] hover:bg-[#F4F5F7] hover:text-black shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
