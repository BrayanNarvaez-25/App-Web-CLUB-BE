import {
  Dependent,
  TripApplication,
  TripApplicationStatus,
  TripDestinationQuota,
  Warranty,
} from '../types';

export const MIN_VOID_REASON_LENGTH = 10;

export const TRIP_APPLICATION_STATUSES: readonly TripApplicationStatus[] = [
  'Postulada',
  'En revisión',
  'Confirmada',
];

export function countConfirmedByDestination(
  applications: TripApplication[],
  destino: string
): number {
  return applications.filter((a) => a.destino === destino && a.estado === 'Confirmada').length;
}

export function getQuotaForDestination(
  quotas: TripDestinationQuota[],
  destino: string
): number {
  return quotas.find((q) => q.destino === destino)?.cupoMaximo ?? 0;
}

export function canConfirmTripApplication(
  applications: TripApplication[],
  quotas: TripDestinationQuota[],
  applicationId: string
): { ok: boolean; error?: string; occupied: number; max: number } {
  const app = applications.find((a) => a.id === applicationId);
  if (!app) {
    return { ok: false, error: 'Postulación no encontrada.', occupied: 0, max: 0 };
  }
  const max = getQuotaForDestination(quotas, app.destino);
  const occupied = countConfirmedByDestination(applications, app.destino);
  if (app.estado === 'Confirmada') {
    return { ok: true, occupied, max };
  }
  if (occupied >= max) {
    return {
      ok: false,
      error: `Cupo lleno en ${app.destino} (${occupied}/${max} confirmadas). Aumenta el cupo para confirmar.`,
      occupied,
      max,
    };
  }
  return { ok: true, occupied, max };
}

export function canUpdateDestinationQuota(
  applications: TripApplication[],
  destino: string,
  nextQuota: number
): { ok: boolean; error?: string } {
  if (!Number.isInteger(nextQuota) || nextQuota < 1) {
    return { ok: false, error: 'El cupo debe ser un número entero mayor o igual a 1.' };
  }
  const occupied = countConfirmedByDestination(applications, destino);
  if (nextQuota < occupied) {
    return {
      ok: false,
      error: `No puedes reducir el cupo por debajo de las ${occupied} postulaciones confirmadas.`,
    };
  }
  return { ok: true };
}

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
