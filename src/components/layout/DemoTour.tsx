import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../store/AppContext';
import { ModuleId } from '../../types';

interface TourStep {
  id: string;
  title: string;
  description: string;
  module: ModuleId;
  selector: string;
  expandSidebar?: boolean;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'sidebar',
    title: 'Menú lateral desplegable',
    description: 'Pasa el mouse para expandir los 9 grupos de módulos o fíjalo desde el botón inferior.',
    module: 'dashboard',
    selector: '[data-tour="sidebar"]',
    expandSidebar: true,
  },
  {
    id: 'kpis',
    title: 'Indicadores principales',
    description: 'Supervisa dependientes activos, activaciones, puntos otorgados y canjes efectivos.',
    module: 'dashboard',
    selector: '[data-tour="dashboard-kpis"]',
  },
  {
    id: 'attention',
    title: 'Atención requerida',
    description: 'Accede directo a subdistribuidores por aprobar, garantías en revisión y pedidos pendientes.',
    module: 'dashboard',
    selector: '[data-tour="dashboard-attention"]',
  },
  {
    id: 'alta-dep',
    title: 'Alta de dependiente',
    description: 'Registra participantes, desbloquea cuentas o importa lotes .csv y .xlsx con validación.',
    module: 'dependientes',
    selector: '[data-tour="btn-nuevo-dependiente"]',
  },
  {
    id: 'niveles',
    title: 'Niveles de negocio',
    description: 'Visualiza metas sincronizadas desde Maestros y actualiza niveles en forma individual o masiva.',
    module: 'negocios',
    selector: '[data-tour="negocios-niveles"]',
  },
  {
    id: 'puntos',
    title: 'Puntos por batería',
    description: 'Edita puntos base y factor por línea (FE a AGM) y registra ajustes manuales con motivo.',
    module: 'puntos',
    selector: '[data-tour="puntos-baterias"]',
  },
  {
    id: 'acelerador',
    title: 'Nuevo acelerador',
    description: 'Crea campañas multiplicadoras por audiencia, vigencia y destaque en la aplicación.',
    module: 'aceleradores',
    selector: '[data-tour="btn-nuevo-acelerador"]',
  },
  {
    id: 'garantia',
    title: 'Anular garantía',
    description: 'Anular exige motivo obligatorio (10+ caracteres), revierte puntos y libera la serie.',
    module: 'garantias',
    selector: '[data-tour="garantias-tabla"]',
  },
  {
    id: 'campana',
    title: 'Campañas multicanal',
    description: 'Administra campañas por evento, mensajes automáticos, plantillas y control de bajas.',
    module: 'comunicaciones',
    selector: '[data-tour="btn-nueva-campana"]',
  },
  {
    id: 'beneficios-plan',
    title: 'Beneficios: Plan y montos',
    description: 'Asigna el monto mensual por nivel o cliente en modo Monto o Categoría con suma validada.',
    module: 'beneficios',
    selector: '[data-tour="beneficios-tabs"]',
  },
  {
    id: 'beneficios-ejecucion',
    title: 'Beneficios: Ejecución por local',
    description: 'Registra cada acción de Marketing por local con evidencia y observa caer el saldo al instante.',
    module: 'beneficios',
    selector: '[data-tour="beneficios-tabs"]',
  },
  {
    id: 'beneficios-cierre',
    title: 'Beneficios: Cierre y Reporte',
    description: 'Cierra periodos para ajustar campañas, decide el saldo no usado y descarga reportes en CSV o Excel.',
    module: 'beneficios',
    selector: '[data-tour="beneficios-tabs"]',
  },
  {
    id: 'auditoria',
    title: 'Auditoría inmutable',
    description: 'Cada cambio realizado en el panel queda registrado aquí con fecha, usuario, rol y detalle.',
    module: 'auditoria',
    selector: '[data-tour="auditoria-tabla"]',
  },
];

interface DemoTourProps {
  active: boolean;
  onClose: () => void;
  onForceSidebar: (expanded: boolean) => void;
}

export function DemoTour({ active, onClose, onForceSidebar }: DemoTourProps) {
  const { setActiveModule } = useApp();
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const step = TOUR_STEPS[stepIndex];

  // Reset al abrir
  useEffect(() => {
    if (active) {
      setStepIndex(0);
    } else {
      onForceSidebar(false);
    }
  }, [active, onForceSidebar]);

  // Navegar y localizar elemento del paso actual
  useEffect(() => {
    if (!active || !step) return;
    setActiveModule(step.module);
    onForceSidebar(Boolean(step.expandSidebar));

    const locate = () => {
      const el = document.querySelector(step.selector);
      if (el instanceof HTMLElement) {
        const box = el.getBoundingClientRect();
        if (box.width > 0 && box.height > 0) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
          window.setTimeout(() => {
            const updated = el.getBoundingClientRect();
            setRect(updated.width > 0 && updated.height > 0 ? updated : null);
          }, 180);
          return;
        }
      }
      setRect(null);
    };

    const t = window.setTimeout(locate, 220);
    window.addEventListener('resize', locate);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', locate);
    };
  }, [active, step, setActiveModule, onForceSidebar]);

  // Atajos de teclado
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setStepIndex((i) => (i < TOUR_STEPS.length - 1 ? i + 1 : i));
      }
      if (e.key === 'ArrowLeft') {
        setStepIndex((i) => (i > 0 ? i - 1 : 0));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onClose]);

  if (!active || !step) return null;

  const isMobileSheet = !rect || window.innerWidth < 768;

  // Posición segura del globo en escritorio
  const cardWidth = 340;
  let top = 0;
  let left = 0;
  if (!isMobileSheet && rect) {
    const pad = 14;
    if (rect.right + cardWidth + pad < window.innerWidth) {
      left = rect.right + pad;
      top = Math.min(Math.max(16, rect.top), window.innerHeight - 230);
    } else if (rect.bottom + 210 < window.innerHeight) {
      top = rect.bottom + pad;
      left = Math.min(Math.max(16, rect.left), window.innerWidth - cardWidth - 16);
    } else {
      top = Math.max(16, rect.top - 210);
      left = Math.min(Math.max(16, rect.left), window.innerWidth - cardWidth - 16);
    }
  }

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Recorrido guiado">
      {/* Fondo atenuado / foco */}
      {!isMobileSheet && rect ? (
        <div
          className="fixed inset-0 pointer-events-none transition-all duration-200"
          style={{
            background: 'rgba(0,0,0,0.58)',
            clipPath: `polygon(
              0% 0%, 0% 100%,
              ${Math.max(0, rect.left - 6)}px 100%,
              ${Math.max(0, rect.left - 6)}px ${Math.max(0, rect.top - 6)}px,
              ${rect.right + 6}px ${Math.max(0, rect.top - 6)}px,
              ${rect.right + 6}px ${rect.bottom + 6}px,
              ${Math.max(0, rect.left - 6)}px ${rect.bottom + 6}px,
              ${Math.max(0, rect.left - 6)}px 100%,
              100% 100%, 100% 0%
            )`,
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/55" onClick={onClose} />
      )}

      {/* Borde de foco amarillo */}
      {!isMobileSheet && rect && (
        <div
          className="fixed pointer-events-none rounded-[12px] border-[3px] border-[#FDB71A] transition-all duration-200"
          style={{
            top: Math.max(0, rect.top - 6),
            left: Math.max(0, rect.left - 6),
            width: rect.width + 12,
            height: rect.height + 12,
          }}
        />
      )}

      {/* Globo o hoja inferior */}
      <div
        className={`fixed z-10 bg-white border border-[#C7C9C8] shadow-2xl p-5 ${
          isMobileSheet
            ? 'left-0 right-0 bottom-0 rounded-t-[16px]'
            : 'rounded-[14px] w-[340px]'
        }`}
        style={isMobileSheet ? undefined : { top, left }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold text-[#E30613] tabular-nums">
              Paso {stepIndex + 1} de {TOUR_STEPS.length}
            </p>
            <h3 className="font-display text-[24px] font-extrabold text-black leading-tight mt-0.5">
              {step.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar recorrido"
            className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#55585E] hover:bg-[#F4F5F7] hover:text-black cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <p className="text-[14px] text-[#55585E] leading-relaxed mt-2">
          {step.description}
        </p>

        <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-[#C7C9C8]/50">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-2.5 text-[13px] font-semibold text-[#55585E] hover:text-black cursor-pointer"
          >
            Saltar
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[13px] font-semibold text-black disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (stepIndex < TOUR_STEPS.length - 1) {
                  setStepIndex((i) => i + 1);
                } else {
                  onClose();
                }
              }}
              className="min-h-[40px] px-4 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[14px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{stepIndex === TOUR_STEPS.length - 1 ? 'Finalizar' : 'Siguiente'}</span>
              {stepIndex < TOUR_STEPS.length - 1 && (
                <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
