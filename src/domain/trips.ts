import { TripApplication, TripApplicationStatus, TripDestinationQuota } from '../types';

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
