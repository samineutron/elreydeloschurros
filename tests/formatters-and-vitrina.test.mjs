import assert from 'node:assert/strict';
import test from 'node:test';
import { buildChurroVariant, formatClp } from '../src/shared/formatters.ts';
import {
  buildProductoVariant,
  createProductoAgregadoPayload,
} from '../src/features/vitrina-sabores/logic/vitrinaLogic.ts';

test('formatClp formats Chilean pesos consistently', () => {
  assert.equal(formatClp(0), '$0');
  assert.equal(formatClp(3000), '$3.000');
  assert.equal(formatClp(12500), '$12.500');
  assert.equal(formatClp(-200), '$0');
  assert.equal(formatClp(Number.NaN), '$0');
});

test('buildChurroVariant and buildProductoVariant append chispitas only when permitted', () => {
  assert.deepEqual(
    buildChurroVariant('espanoles-media-docena', 'Españoles 1/2 docena (6un)', false, 'colores'),
    { id: 'espanoles-media-docena', nombre: 'Españoles 1/2 docena (6un)' }
  );
  assert.deepEqual(
    buildChurroVariant('relleno-manjar', 'Relleno Manjar', true, 'sin-chispitas'),
    { id: 'relleno-manjar', nombre: 'Relleno Manjar' }
  );
  assert.deepEqual(
    buildProductoVariant('relleno-nutella', 'Relleno Nutella', true, 'colores'),
    { id: 'relleno-nutella--colores', nombre: 'Relleno Nutella · Chispitas de colores' }
  );
  assert.deepEqual(
    buildProductoVariant('relleno-manjar', 'Relleno Manjar', true, 'chocolate'),
    { id: 'relleno-manjar--chocolate', nombre: 'Relleno Manjar · Chispitas de chocolate' }
  );
});

test('createProductoAgregadoPayload clamps quantity to at least 1', () => {
  assert.deepEqual(
    createProductoAgregadoPayload({ id: 'relleno-manjar', nombre: 'Relleno Manjar', precio: 2000 }, 0),
    { id: 'relleno-manjar', nombre: 'Relleno Manjar', precio: 2000, cantidad: 1 }
  );
});
