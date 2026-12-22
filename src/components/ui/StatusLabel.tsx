import { AlertCircle, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';

export type StatusTone = 'exito' | 'advertencia' | 'error' | 'info' | 'neutro';

const TONE_CLASSES: Record<StatusTone, { text: string; icon: typeof CheckCircle2 }> = {
  exito: { text: 'text-[#15803D]', icon: CheckCircle2 },
  advertencia: { text: 'text-[#B45309]', icon: Clock },
  error: { text: 'text-[#B91C1C]', icon: XCircle },
  info: { text: 'text-[#1D4ED8]', icon: Info },
  neutro: { text: 'text-[#55585E]', icon: AlertCircle },
};

export function inferStatusTone(label: string): StatusTone {
  const low = label.toLowerCase();
  if (
    low.includes('activ') ||
    low.includes('vigente') ||
    low.includes('entregad') ||
    low.includes('aprobad') ||
    low.includes('publicada') ||
    low.includes('enviada') ||
    low.includes('confirmada') ||
    low.includes('clasificado')
  ) {
    return 'exito';
  }
  if (
    low.includes('pendiente') ||
    low.includes('revisión') ||
    low.includes('revision') ||
    low.includes('evaluación') ||
    low.includes('evaluacion') ||
    low.includes('procesando') ||
    low.includes('programada') ||
    low.includes('programado') ||
    low.includes('pausado') ||
    low.includes('en camino') ||
    low.includes('seguimiento')
  ) {
    return 'advertencia';
  }
  if (
    low.includes('anulad') ||
    low.includes('cancelad') ||
    low.includes('inactiv') ||
    low.includes('bloquead') ||
    low.includes('rechazad') ||
    low.includes('reemplazo') ||
    low.includes('error')
  ) {
    return 'error';
  }
  if (
    low.includes('despachado') ||
    low.includes('borrador') ||
    low.includes('personalizado') ||
    low.includes('postulada') ||
    low.includes('liberada')
  ) {
    return 'info';
  }
  return 'neutro';
}

export function StatusLabel({ label, tone }: { label: string; tone?: StatusTone }) {
  const resolved = tone ?? inferStatusTone(label);
  const cfg = TONE_CLASSES[resolved];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap ${cfg.text}`}>
      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
