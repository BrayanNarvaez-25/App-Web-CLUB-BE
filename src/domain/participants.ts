import { Business, Dependent, NivelId } from '../types';

const VALID_LEVELS: readonly NivelId[] = ['bronce', 'plata', 'oro', 'diamante'];

export interface ValidatedDependentRow {
  rowNumber: number;
  cedula: string;
  nombre: string;
  correo: string;
  tienda: string;
  valido: boolean;
  error?: string;
}

export interface ValidatedLevelRow {
  rowNumber: number;
  negocioId: string;
  negocioNombre: string;
  nivelId: NivelId | '';
  valido: boolean;
  error?: string;
}

export interface AdjustmentResult {
  ok: boolean;
  error?: string;
  nextSaldo?: number;
  nextPeriodo?: number;
}

export function validateDependentRows(
  rows: string[][],
  existingCedulas: Set<string>
): ValidatedDependentRow[] {
  const seen = new Set(existingCedulas);
  return rows.map((cells, idx) => {
    const cedula = (cells[0] ?? '').trim();
    const nombre = (cells[1] ?? '').trim();
    const correo = (cells[2] ?? '').trim();
    const tienda = (cells[3] ?? '').trim();
    const errors: string[] = [];

    if (!/^\d{10}$/.test(cedula)) errors.push('Cédula debe tener 10 dígitos');
    else if (seen.has(cedula)) errors.push('Cédula duplicada');
    if (nombre.length < 3) errors.push('Nombre incompleto');
    if (!correo.includes('@')) errors.push('Correo inválido');
    if (!tienda) errors.push('Tienda requerida');

    const valido = errors.length === 0;
    if (valido) seen.add(cedula);
    return {
      rowNumber: idx + 1,
      cedula,
      nombre,
      correo,
      tienda,
      valido,
      error: errors.length > 0 ? errors.join('; ') : undefined,
    };
  });
}

export function validateBusinessLevelRows(
  rows: string[][],
  businesses: Business[]
): ValidatedLevelRow[] {
  const bizMap = new Map(businesses.map((b) => [b.id.toLowerCase(), b]));
  return rows.map((cells, idx) => {
    const rawId = (cells[0] ?? '').trim();
    const rawLevel = (cells[1] ?? '').trim().toLowerCase();
    const biz = bizMap.get(rawId.toLowerCase());
    const errors: string[] = [];

    if (!biz) errors.push('ID de negocio no existe');
    if (!VALID_LEVELS.includes(rawLevel as NivelId)) {
      errors.push('Nivel inválido (bronce, plata, oro, diamante)');
    }

    return {
      rowNumber: idx + 1,
      negocioId: biz?.id ?? rawId,
      negocioNombre: biz?.nombre ?? 'No encontrado',
      nivelId: VALID_LEVELS.includes(rawLevel as NivelId) ? (rawLevel as NivelId) : '',
      valido: errors.length === 0,
      error: errors.length > 0 ? errors.join('; ') : undefined,
    };
  });
}

export function validatePointAdjustment(
  dependent: Dependent,
  points: number,
  motivo: string
): AdjustmentResult {
  if (!motivo.trim()) {
    return { ok: false, error: 'El motivo es obligatorio para registrar un ajuste.' };
  }
  if (!Number.isFinite(points) || points === 0) {
    return { ok: false, error: 'Ingresa una cantidad de puntos distinta de cero.' };
  }
  const nextSaldo = dependent.saldo + points;
  if (nextSaldo < 0) {
    return {
      ok: false,
      error: `El ajuste dejaría el saldo negativo (${nextSaldo} pts). Saldo actual: ${dependent.saldo} pts.`,
    };
  }
  return {
    ok: true,
    nextSaldo,
    nextPeriodo: Math.max(0, dependent.puntosPeriodo + points),
  };
}

export function unlockDependent(dependents: Dependent[], dependentId: string): Dependent[] {
  return dependents.map((d) =>
    d.id === dependentId && d.estado === 'Bloqueado' ? { ...d, estado: 'Activo' } : d
  );
}
