import {
  AppModuleGroup,
  AppModuleMaster,
  BenefitCategory,
  BenefitMaster,
  BenefitRequestStatus,
  Business,
  Dependent,
  NivelId,
  ProfileMaster,
} from '../types';

export const APP_MODULE_GROUPS: readonly AppModuleGroup[] = [
  'Principal',
  'Puntos y premios',
  'Negocio',
  'Cuenta e información',
];

export const BENEFIT_CATEGORIES: readonly BenefitCategory[] = [
  'Branding y señalética',
  'Pauta digital',
  'Material POP',
  'Soporte y capacitación',
  'Experiencias y viajes',
];

export const BENEFIT_REQUEST_STATUSES: readonly BenefitRequestStatus[] = [
  'Enviada',
  'En evaluación',
  'Aprobada',
  'Entregada',
  'Rechazada',
];

export const NIVEL_ORDER: Record<NivelId, number> = {
  bronce: 1,
  plata: 2,
  oro: 3,
  diamante: 4,
};

export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

export function hasDuplicateProfileName(
  profiles: ProfileMaster[],
  candidateName: string,
  excludeId?: string
): boolean {
  const normalized = normalizeName(candidateName);
  if (!normalized) return false;
  return profiles.some((p) => p.id !== excludeId && normalizeName(p.nombre) === normalized);
}

export function countProfileUsers(
  profileId: string,
  dependents: Dependent[],
  businesses: Business[]
): number {
  const depCount = dependents.filter((d) => d.perfilId === profileId).length;
  const bizCount = businesses.filter((b) => b.perfilId === profileId).length;
  return depCount + bizCount;
}

export function canDeactivateProfile(
  profileId: string,
  dependents: Dependent[],
  businesses: Business[]
): boolean {
  return countProfileUsers(profileId, dependents, businesses) === 0;
}

export function canAssignModuleToProfile(
  appModules: AppModuleMaster[],
  moduleId: string
): boolean {
  const mod = appModules.find((m) => m.id === moduleId);
  return Boolean(mod && mod.activo);
}

export function toggleAppModuleState(
  appModules: AppModuleMaster[],
  profiles: ProfileMaster[],
  moduleId: string
): {
  appModules: AppModuleMaster[];
  profiles: ProfileMaster[];
  removedFromProfiles: string[];
  nextActive: boolean;
} {
  const target = appModules.find((m) => m.id === moduleId);
  if (!target) {
    return { appModules, profiles, removedFromProfiles: [], nextActive: false };
  }
  const nextActive = !target.activo;
  const nextModules = appModules.map((m) =>
    m.id === moduleId ? { ...m, activo: nextActive } : m
  );
  if (nextActive) {
    return { appModules: nextModules, profiles, removedFromProfiles: [], nextActive };
  }
  const removedFromProfiles: string[] = [];
  const nextProfiles = profiles.map((p) => {
    if (!p.modulosIds.includes(moduleId)) return p;
    removedFromProfiles.push(p.nombre);
    return { ...p, modulosIds: p.modulosIds.filter((id) => id !== moduleId) };
  });
  return { appModules: nextModules, profiles: nextProfiles, removedFromProfiles, nextActive };
}

export function getDefaultBenefitsForUser(
  benefits: BenefitMaster[],
  profileId: string,
  nivelId: NivelId
): string[] {
  const userLevel = NIVEL_ORDER[nivelId] ?? 1;
  return benefits
    .filter(
      (b) =>
        b.activo &&
        b.perfilesIds.includes(profileId) &&
        (NIVEL_ORDER[b.nivelMinimo] ?? 1) <= userLevel
    )
    .map((b) => b.id)
    .sort();
}

export function isCustomizedBenefitSet(currentIds: string[], defaultIds: string[]): boolean {
  const a = Array.from(new Set(currentIds)).sort();
  const b = Array.from(new Set(defaultIds)).sort();
  if (a.length !== b.length) return true;
  return a.some((id, idx) => id !== b[idx]);
}
