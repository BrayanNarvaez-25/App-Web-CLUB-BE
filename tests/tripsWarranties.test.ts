import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSeedState } from '../src/data/seed.ts';
import {
  canConfirmTripApplication,
  canUpdateDestinationQuota,
  isValidVoidReason,
  voidWarrantyAction,
} from '../src/domain/tripsWarranties.ts';

describe('Fase 3 · Postulaciones de viajes y cupos', () => {
  it('incluye al menos una postulacion en cada estado y bloquea confirmar sobre el cupo', () => {
    const seed = createSeedState();
    const states = new Set(seed.tripApplications.map((a) => a.estado));
    assert.equal(states.has('Postulada'), true);
    assert.equal(states.has('En revisión'), true);
    assert.equal(states.has('Confirmada'), true);

    const canConfirmCartagena = canConfirmTripApplication(
      seed.tripApplications,
      seed.tripQuotas,
      'post-02'
    );
    assert.equal(canConfirmCartagena.ok, true);

    const fullQuotas = seed.tripQuotas.map((q) =>
      q.destino === 'Cartagena de Indias 2027' ? { ...q, cupoMaximo: 1 } : q
    );
    const blocked = canConfirmTripApplication(seed.tripApplications, fullQuotas, 'post-02');
    assert.equal(blocked.ok, false);

    const badQuota = canUpdateDestinationQuota(
      seed.tripApplications,
      'Cartagena de Indias 2027',
      0
    );
    assert.equal(badQuota.ok, false);
  });
});

describe('Fase 3 · Anulacion de garantias y liberacion de serie', () => {
  it('exige un motivo de al menos 10 caracteres antes de anular', () => {
    assert.equal(isValidVoidReason(''), false);
    assert.equal(isValidVoidReason('corto'), false);
    assert.equal(isValidVoidReason('   123456789   '), false);
    assert.equal(isValidVoidReason('Serie duplicada en auditoría'), true);

    const seed = createSeedState();
    const activeWarranty = seed.warranties.find((w) => w.estado === 'Vigente')!;
    const rejected = voidWarrantyAction(seed.warranties, seed.dependents, activeWarranty.id, 'corto');
    assert.equal(rejected.ok, false);
  });

  it('revierte los puntos y libera la serie al anular con motivo valido', () => {
    const seed = createSeedState();
    const activeWarranty = seed.warranties.find((w) => w.estado === 'Vigente')!;
    const prevDep = seed.dependents.find((d) => d.id === activeWarranty.dependienteId)!;

    const result = voidWarrantyAction(
      seed.warranties,
      seed.dependents,
      activeWarranty.id,
      'Serie duplicada confirmada por soporte técnico'
    );
    assert.equal(result.ok, true);
    assert.equal(result.revertedPoints, activeWarranty.puntosOtorgados);
    assert.equal(result.nextSaldo, Math.max(0, prevDep.saldo - activeWarranty.puntosOtorgados));

    const updatedWarranty = result.warranties.find((w) => w.id === activeWarranty.id)!;
    assert.equal(updatedWarranty.estado, 'Anulada');
    assert.equal(updatedWarranty.serieEstado, 'Liberada');
  });
});
