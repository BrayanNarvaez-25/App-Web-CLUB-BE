import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canAccessModule, canEditModule } from '../src/constants.ts';
import { createSeedState } from '../src/data/seed.ts';

describe('Fase 4 · Matriz de permisos por rol', () => {
  it('respeta Dashboard (solo Admin edita) y Auditoria (Soporte sin acceso, resto solo lectura)', () => {
    assert.equal(canEditModule('administrador', 'dashboard'), true);
    assert.equal(canEditModule('marketing', 'dashboard'), false);
    assert.equal(canEditModule('soporte', 'dashboard'), false);
    assert.equal(canEditModule('solo_lectura', 'dashboard'), false);

    assert.equal(canAccessModule('soporte', 'auditoria'), false);
    assert.equal(canAccessModule('administrador', 'auditoria'), true);
    assert.equal(canEditModule('administrador', 'auditoria'), false);
    assert.equal(canEditModule('marketing', 'auditoria'), false);
  });

  it('mantiene Canjes en solo lectura y restringe Maestros estructurales a Admin y Solo lectura', () => {
    assert.equal(canEditModule('administrador', 'canjes'), false);
    assert.equal(canEditModule('marketing', 'canjes'), false);
    assert.equal(canEditModule('soporte', 'canjes'), false);

    for (const mod of ['segmentos', 'modulos_app', 'perfiles'] as const) {
      assert.equal(canEditModule('administrador', mod), true);
      assert.equal(canAccessModule('marketing', mod), false);
      assert.equal(canAccessModule('soporte', mod), false);
      assert.equal(canAccessModule('solo_lectura', mod), true);
      assert.equal(canEditModule('solo_lectura', mod), false);
    }
  });
});

describe('Fase 4 · Parametros operativos y mensajes automaticos', () => {
  it('incluye los 7 mensajes automaticos, puntos por capacitacion desactivado y presupuesto 1.5%', () => {
    const seed = createSeedState();
    assert.equal(seed.automatedMessages.length, 7);
    assert.equal(seed.settings.puntosPorCapacitacion, false);
    assert.equal(seed.settings.porcentajePresupuestoDependientes, 1.5);
    assert.ok(seed.settings.valorPuntoUsd > 0);
    assert.ok(seed.settings.duracionSesionMin > 0);
    assert.ok(seed.settings.estadosCanje.length >= 4);
    assert.ok(seed.settings.certificadoFirmante.length > 0);
  });
});
