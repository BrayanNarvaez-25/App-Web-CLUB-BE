import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { canAccessModule, canEditModule, NAV_ITEMS } from '../src/constants.ts';
import { RoleId } from '../src/types.ts';

function listSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listSourceFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results;
}

describe('Fase 5 · Regresion integral y criterios de aceptacion', () => {
  it('verifica que no existan emojis ni nombres antiguos en todo src/', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files = listSourceFiles(srcDir);
    const legacyPattern = /Cliente comercial|Cliente estratégico|Dependiente estándar|Subdistribuidor activo/;
    const emojiPattern = /\p{Extended_Pictographic}/u;

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      assert.equal(
        legacyPattern.test(content),
        false,
        `Nombre antiguo encontrado en ${path.relative(process.cwd(), file)}`
      );
      assert.equal(
        emojiPattern.test(content),
        false,
        `Emoji encontrado en ${path.relative(process.cwd(), file)}`
      );
    }
  });

  it('recorre los cuatro roles contra todos los 22 modulos del panel', () => {
    const expectedAccessCount: Record<RoleId, number> = {
      administrador: 22,
      marketing: 17,
      soporte: 5,
      solo_lectura: 20,
    };

    for (const [role, expectedCount] of Object.entries(expectedAccessCount) as [RoleId, number][]) {
      const accessible = NAV_ITEMS.filter((item) => canAccessModule(role, item.id));
      assert.equal(accessible.length, expectedCount, `Conteo de acceso inesperado para rol ${role}`);
    }

    for (const item of NAV_ITEMS) {
      assert.equal(canEditModule('solo_lectura', item.id), false);
    }
  });
});
