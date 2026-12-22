import type { RoleId } from '../types';
import type {
  Categoria,
  Ejecucion,
  Local,
  Periodo,
  PlanBeneficios,
} from '../types/benefitsContract';

export function sumPlanCategories(porCategoria?: Partial<Record<Categoria, number>>): number {
  if (!porCategoria) return 0;
  return Object.values(porCategoria).reduce((acc, v) => acc + (typeof v === 'number' ? v : 0), 0);
}

export function validatePlan(plan: PlanBeneficios): string | null {
  if (!Number.isFinite(plan.montoMensual) || plan.montoMensual <= 0) {
    return 'El monto mensual debe ser mayor a cero.';
  }
  if (plan.modo === 'categoria') {
    const sum = sumPlanCategories(plan.porCategoria);
    if (sum > plan.montoMensual) {
      return `La suma por categoría (USD ${sum}) supera el monto mensual (USD ${plan.montoMensual}).`;
    }
  }
  return null;
}

export function getExecutedAmount(
  executions: Ejecucion[],
  clienteId: string,
  periodoId: string
): number {
  return executions
    .filter(
      (e) =>
        e.clienteId === clienteId &&
        e.periodoId === periodoId &&
        (e.estado === 'registrada' || e.estado === 'validada')
    )
    .reduce((sum, e) => sum + e.monto, 0);
}

export function getClientBalance(
  plan: PlanBeneficios | undefined,
  executions: Ejecucion[],
  periodoId: string
): { asignado: number; ejecutado: number; saldo: number } {
  const asignado = plan?.montoMensual ?? 0;
  const ejecutado = plan ? getExecutedAmount(executions, plan.clienteId, periodoId) : 0;
  return { asignado, ejecutado, saldo: asignado - ejecutado };
}

export function canRegisterExecution(params: {
  periodo: Periodo;
  saldo: number;
  monto: number;
  role: RoleId;
  overrideReason?: string;
}): { ok: boolean; error?: string; requiresAdminOverride?: boolean } {
  if (params.periodo.estado === 'cerrado') {
    return { ok: false, error: 'El periodo está cerrado y no admite nuevas ejecuciones.' };
  }
  if (!Number.isFinite(params.monto) || params.monto <= 0) {
    return { ok: false, error: 'El monto de la ejecución debe ser mayor a cero.' };
  }
  if (params.saldo - params.monto < 0) {
    if (params.role !== 'administrador') {
      return {
        ok: false,
        error: 'El monto supera el saldo disponible. Solo el Administrador puede autorizar sobregiro con motivo.',
      };
    }
    const reason = (params.overrideReason ?? '').trim();
    if (reason.length < 10) {
      return {
        ok: false,
        requiresAdminOverride: true,
        error: 'Para autorizar saldo negativo debes ingresar un motivo de al menos 10 caracteres.',
      };
    }
  }
  return { ok: true };
}

export function validateAnnulReason(reason: string): string | null {
  if (reason.trim().length < 10) {
    return 'El motivo de anulación es obligatorio (mínimo 10 caracteres).';
  }
  return null;
}

export function canEditBenefitsRole(role: RoleId): boolean {
  return role === 'administrador' || role === 'marketing';
}

export function canCloseOrReopenPeriod(role: RoleId): boolean {
  return role === 'administrador';
}

export function canAccessBenefitsOperations(role: RoleId): boolean {
  return role !== 'soporte';
}

export function canEditCampaignsInPeriod(periodo: Periodo | undefined): boolean {
  return periodo?.estado === 'en_ajuste';
}

export function getLocalTotals(
  executions: Ejecucion[],
  locales: Local[],
  clienteId: string,
  periodoId: string
): { local: Local; total: number; count: number; byCategory: Partial<Record<Categoria, number>> }[] {
  const active = executions.filter(
    (e) =>
      e.clienteId === clienteId &&
      e.periodoId === periodoId &&
      (e.estado === 'registrada' || e.estado === 'validada')
  );
  return locales
    .filter((l) => l.clienteId === clienteId)
    .map((local) => {
      const list = active.filter((e) => e.localId === local.id);
      const byCategory: Partial<Record<Categoria, number>> = {};
      let total = 0;
      for (const item of list) {
        total += item.monto;
        byCategory[item.categoria] = (byCategory[item.categoria] ?? 0) + item.monto;
      }
      return { local, total, count: list.length, byCategory };
    });
}
