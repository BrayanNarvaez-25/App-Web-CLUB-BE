import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSeedState } from '../src/data/seed.ts';
import {
  APP_MODULE_GROUPS,
  BENEFIT_CATEGORIES,
  canAssignModuleToProfile,
  canDeactivateProfile,
  getDefaultBenefitsForUser,
  hasDuplicateProfileName,
  isCustomizedBenefitSet,
  toggleAppModuleState,
} from '../src/domain/masters.ts';

describe('Fase 1 · Maestros de modulos, perfiles y beneficios', () => {
  it('carga 19 modulos agrupados en 4 grupos y 5 perfiles con nombres unificados', () => {
    const seed = createSeedState();
    assert.equal(seed.appModules.length, 19);
    const groups = new Set(seed.appModules.map((m) => m.categoria));
    assert.equal(groups.size, APP_MODULE_GROUPS.length);

    assert.equal(seed.profiles.length, 5);
    assert.deepEqual(
      seed.profiles.map((p) => p.nombre),
      ['Dependiente', 'Subdistribuidor', 'Distribuidor', 'Mayorista', 'Detallista']
    );
  });

  it('impide asignar un modulo inactivo y al desactivarlo lo quita de los perfiles', () => {
    const seed = createSeedState();
    assert.equal(canAssignModuleToProfile(seed.appModules, 'inicio'), true);

    const updated = toggleAppModuleState(seed.appModules, seed.profiles, 'inicio');
    assert.equal(updated.nextActive, false);
    assert.equal(canAssignModuleToProfile(updated.appModules, 'inicio'), false);
    assert.ok(updated.removedFromProfiles.length > 0);
    for (const profile of updated.profiles) {
      assert.equal(profile.modulosIds.includes('inicio'), false);
    }
  });

  it('impide desactivar un perfil con usuarios asignados y rechaza nombres duplicados', () => {
    const seed = createSeedState();
    assert.equal(canDeactivateProfile('perf-dependiente', seed.dependents, seed.businesses), false);
    assert.equal(canDeactivateProfile('perf-distribuidor', seed.dependents, seed.businesses), false);
    assert.equal(canDeactivateProfile('perf-sin-usuarios', seed.dependents, seed.businesses), true);

    assert.equal(hasDuplicateProfileName(seed.profiles, '  dependiente '), true);
    assert.equal(hasDuplicateProfileName(seed.profiles, 'Dependiente', 'perf-dependiente'), false);
    assert.equal(hasDuplicateProfileName(seed.profiles, 'Distribuidor regional'), false);
  });

  it('carga 38 beneficios en 5 categorias (8, 8, 8, 7, 7) y 6 solicitudes iniciales', () => {
    const seed = createSeedState();
    assert.equal(seed.benefits.length, 38);
    assert.equal(seed.benefitRequests.length, 6);

    const counts = BENEFIT_CATEGORIES.map(
      (cat) => seed.benefits.filter((b) => b.categoria === cat).length
    );
    assert.deepEqual(counts, [8, 8, 8, 7, 7]);
  });

  it('detecta cuando los beneficios de un usuario difieren de su perfil y nivel', () => {
    const seed = createSeedState();
    const defaults = getDefaultBenefitsForUser(seed.benefits, 'perf-dependiente', 'plata');
    assert.equal(isCustomizedBenefitSet(defaults, defaults), false);
    assert.equal(isCustomizedBenefitSet([...defaults, 'ben-33'], defaults), true);
  });
});
