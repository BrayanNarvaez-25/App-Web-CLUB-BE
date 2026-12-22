import { Dependent, Warranty } from '../types';

export const MIN_VOID_REASON_LENGTH = 10;

export function isValidVoidReason(motivo: string): boolean {
  return motivo.trim().length >= MIN_VOID_REASON_LENGTH;
}

export function voidWarrantyAction(
  warranties: Warranty[],
  dependents: Dependent[],
  warrantyId: string,
  motivo: string
): {
  ok: boolean;
  error?: string;
  warranties: Warranty[];
  dependents: Dependent[];
  prevSaldo: number;
  nextSaldo: number;
  revertedPoints: number;
} {
  if (!isValidVoidReason(motivo)) {
    return {
      ok: false,
      error: `El motivo debe tener al menos ${MIN_VOID_REASON_LENGTH} caracteres.`,
      warranties,
      dependents,
      prevSaldo: 0,
      nextSaldo: 0,
      revertedPoints: 0,
    };
  }
  const target = warranties.find((w) => w.id === warrantyId);
  if (!target || target.estado === 'Anulada') {
    return {
      ok: false,
      error: 'La garantía no existe o ya se encuentra anulada.',
      warranties,
      dependents,
      prevSaldo: 0,
      nextSaldo: 0,
      revertedPoints: 0,
    };
  }

  const pts = target.puntosOtorgados;
  const dep = dependents.find((d) => d.id === target.dependienteId);
  const prevSaldo = dep?.saldo ?? 0;
  const nextSaldo = Math.max(0, prevSaldo - pts);

  const nextWarranties = warranties.map((w) =>
    w.id === warrantyId
      ? {
          ...w,
          estado: 'Anulada' as const,
          serieEstado: 'Liberada' as const,
          motivoAnulacion: motivo.trim(),
        }
      : w
  );

  const nextDependents = dependents.map((d) =>
    d.id === target.dependienteId
      ? {
          ...d,
          saldo: nextSaldo,
          puntosPeriodo: Math.max(0, d.puntosPeriodo - pts),
          activaciones: Math.max(0, d.activaciones - 1),
        }
      : d
  );

  return {
    ok: true,
    warranties: nextWarranties,
    dependents: nextDependents,
    prevSaldo,
    nextSaldo,
    revertedPoints: pts,
  };
}
