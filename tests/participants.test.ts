import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSeedState } from '../src/data/seed.ts';
import {
  unlockDependent,
  validateBusinessLevelRows,
  validateDependentRows,
  validatePointAdjustment,
} from '../src/domain/participants.ts';
import { buildXlsxBytes, parseCsvText, parseXlsxBytes } from '../src/utils/spreadsheet.ts';

describe('Fase 2 · Participantes, carga masiva y ajustes', () => {
  it('incluye 2 dependientes bloqueados en la semilla y permite desbloquearlos a Activo', () => {
    const seed = createSeedState();
    const blocked = seed.dependents.filter((d) => d.estado === 'Bloqueado');
    assert.equal(blocked.length, 2);

    const updated = unlockDependent(seed.dependents, blocked[0].id);
    const target = updated.find((d) => d.id === blocked[0].id);
    assert.equal(target?.estado, 'Activo');
  });

  it('separa filas validas e invalidas en carga masiva de dependientes y niveles', () => {
    const seed = createSeedState();
    const existing = new Set(seed.dependents.map((d) => d.cedula));
    const depValidation = validateDependentRows(
      [
        ['9900008801', 'Renata Delgado', 'renata@demo-club.ec', 'Matriz Kennedy'],
        ['123', 'Invalido', 'sin-correo', ''],
        [seed.dependents[0].cedula, 'Duplicado', 'dup@demo-club.ec', 'Matriz'],
      ],
      existing
    );
    assert.equal(depValidation.filter((r) => r.valido).length, 1);
    assert.equal(depValidation.filter((r) => !r.valido).length, 2);
    assert.ok(depValidation[1].error?.includes('10 dígitos'));
    assert.ok(depValidation[2].error?.includes('duplicada'));

    const levelValidation = validateBusinessLevelRows(
      [
        ['neg-01', 'oro'],
        ['neg-999', 'platino'],
      ],
      seed.businesses
    );
    assert.equal(levelValidation.filter((r) => r.valido).length, 1);
    assert.equal(levelValidation.filter((r) => !r.valido).length, 1);
  });

  it('rechaza ajustes manuales sin motivo y evita saldos negativos', () => {
    const seed = createSeedState();
    const dep = { ...seed.dependents[0], saldo: 500 };

    const noReason = validatePointAdjustment(dep, 100, '   ');
    assert.equal(noReason.ok, false);

    const negative = validatePointAdjustment(dep, -600, 'Descuento por error');
    assert.equal(negative.ok, false);

    const valid = validatePointAdjustment(dep, -200, 'Corrección verificada');
    assert.equal(valid.ok, true);
    assert.equal(valid.nextSaldo, 300);
  });

  it('genera y lee archivos XLSX y CSV conservando encabezados y filas', async () => {
    const headers = ['cedula', 'nombre', 'saldo'];
    const rows = [
      ['9900008801', 'Renata Delgado', 1250],
      ['9900008802', 'Diego Tipán', 840],
    ];
    const bytes = buildXlsxBytes(headers, rows);
    const parsedXlsx = await parseXlsxBytes(bytes);
    assert.deepEqual(parsedXlsx, [
      ['cedula', 'nombre', 'saldo'],
      ['9900008801', 'Renata Delgado', '1250'],
      ['9900008802', 'Diego Tipán', '840'],
    ]);

    const parsedCsv = parseCsvText('cedula,nombre\n9900008801,Renata Delgado');
    assert.deepEqual(parsedCsv, [
      ['cedula', 'nombre'],
      ['9900008801', 'Renata Delgado'],
    ]);
  });
});
