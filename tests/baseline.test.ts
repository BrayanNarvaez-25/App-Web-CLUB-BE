import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canAccessModule, canWrite, NAV_ITEMS } from '../src/constants.ts';
import { createSeedState } from '../src/data/seed.ts';

describe('Linea base de permisos y navegacion', () => {
  it('mantiene los 22 modulos registrados en la navegacion', () => {
    assert.equal(NAV_ITEMS.length, 22);
  });

  it('impide escritura al rol solo_lectura y la habilita en roles operativos', () => {
    assert.equal(canWrite('solo_lectura'), false);
    assert.equal(canWrite('administrador'), true);
    assert.equal(canWrite('marketing'), true);
    assert.equal(canWrite('soporte'), true);
  });

  it('restringe acceso de usuarios y configuracion al rol administrador', () => {
    assert.equal(canAccessModule('administrador', 'usuarios'), true);
    assert.equal(canAccessModule('administrador', 'configuracion'), true);
    assert.equal(canAccessModule('marketing', 'usuarios'), false);
    assert.equal(canAccessModule('soporte', 'configuracion'), false);
    assert.equal(canAccessModule('solo_lectura', 'usuarios'), false);
  });
});

describe('Linea base de datos semilla', () => {
  it('genera los conteos minimos esperados por la especificacion', () => {
    const seed = createSeedState();
    assert.equal(seed.dependents.length, 40);
    assert.equal(seed.businesses.length, 12);
    assert.equal(seed.warranties.length, 40);
    assert.equal(seed.maintenances.length, 18);
    assert.equal(seed.redemptions.length, 8);
  });
});
