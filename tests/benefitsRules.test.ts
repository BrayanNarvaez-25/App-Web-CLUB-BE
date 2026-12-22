import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createBenefitsSeedState } from '../src/data/benefitsPlanSeed.ts';
import {
  canAccessBenefitsOperations,
  canCloseOrReopenPeriod,
  canEditCampaignsInPeriod,
  canRegisterExecution,
  getClientBalance,
  getLocalTotals,
  validateAnnulReason,
  validatePlan,
} from '../src/domain/benefitsRules.ts';

describe('Benefits backoffice rules and B10 seed (Fase B1)', () => {
  const seed = createBenefitsSeedState();

  it('B10: seeds 8 clients, 2-4 locals each, 3 periods, 25 campaigns, and 60 executions', () => {
    assert.equal(seed.clientes.length, 8);
    assert.equal(seed.periodos.length, 3);
    assert.equal(seed.campanas.length, 25);
    assert.equal(seed.ejecuciones.length, 60);

    for (const cli of seed.clientes) {
      const count = seed.locales.filter((l) => l.clienteId === cli.id).length;
      assert.ok(count >= 2 && count <= 4, `${cli.nombre} should have 2-4 locals`);
    }

    const nearLimit = getClientBalance(
      seed.planes.find((p) => p.clienteId === 'cli-dist-02'),
      seed.ejecuciones,
      'per-2026-12'
    );
    assert.equal(nearLimit.saldo, 40);

    const zeroBalance = getClientBalance(
      seed.planes.find((p) => p.clienteId === 'cli-may-02'),
      seed.ejecuciones,
      'per-2026-12'
    );
    assert.equal(zeroBalance.saldo, 0);
  });

  it('Rule 2 & 3: blocks category sum over monthly amount and excludes anulada from balance', () => {
    const err = validatePlan({
      clienteId: 'cli-dist-01',
      anio: 2026,
      modo: 'categoria',
      montoMensual: 500,
      porCategoria: { branding: 400, pauta_digital: 200 },
      origen: 'personalizado',
    });
    assert.ok(err);

    const distBal = getClientBalance(
      seed.planes.find((p) => p.clienteId === 'cli-dist-01'),
      seed.ejecuciones,
      'per-2026-12'
    );
    assert.equal(distBal.ejecutado, 1340);
    assert.equal(distBal.saldo, 210);

    const locals = getLocalTotals(seed.ejecuciones, seed.locales, 'cli-dist-01', 'per-2026-12');
    assert.equal(locals.reduce((s, l) => s + l.total, 0), distBal.ejecutado);
  });

  it('Rule 4, 6 & 7: enforces overdraft limit, annul reason, closed period lock, and campaign window', () => {
    const openPeriod = seed.periodos.find((p) => p.estado === 'abierto')!;
    const adjustPeriod = seed.periodos.find((p) => p.estado === 'en_ajuste')!;
    const closedPeriod = seed.periodos.find((p) => p.estado === 'cerrado')!;

    assert.equal(canRegisterExecution({ periodo: openPeriod, saldo: 100, monto: 200, role: 'marketing' }).ok, false);
    assert.equal(canRegisterExecution({ periodo: openPeriod, saldo: 100, monto: 200, role: 'administrador', overrideReason: 'corto' }).ok, false);
    assert.equal(canRegisterExecution({ periodo: openPeriod, saldo: 100, monto: 200, role: 'administrador', overrideReason: 'Aprobación especial gerencia comercial' }).ok, true);
    assert.equal(canRegisterExecution({ periodo: closedPeriod, saldo: 500, monto: 100, role: 'administrador' }).ok, false);

    assert.ok(validateAnnulReason(''));
    assert.equal(validateAnnulReason('Factura anulada por proveedor'), null);

    assert.equal(canEditCampaignsInPeriod(openPeriod), false);
    assert.equal(canEditCampaignsInPeriod(adjustPeriod), true);
    assert.equal(canAccessBenefitsOperations('soporte'), false);
    assert.equal(canCloseOrReopenPeriod('marketing'), false);
    assert.equal(canCloseOrReopenPeriod('administrador'), true);
  });
});
