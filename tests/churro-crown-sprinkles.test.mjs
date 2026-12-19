import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createChurroCurve } from '../src/features/churro-3d/logic/churroGeometry.ts';
import { createFillingCrownSurface } from '../src/features/churro-3d/logic/churroCrownGeometry.ts';
import { buildSprinkleMatrices } from '../src/features/churro-3d/logic/churroSprinkles.ts';
import { buildChurroVariant, getChispitasShortSuffix } from '../src/shared/domain/churros.ts';

test('createFillingCrownSurface builds organic dome clustered at upper tip with outward normals', () => {
  const curve = createChurroCurve();
  const crown = createFillingCrownSurface(curve);
  const posAttr = crown.geometry.getAttribute('position');
  const normAttr = crown.geometry.getAttribute('normal');

  assert.ok(posAttr.count > 0);
  assert.equal(posAttr.count, normAttr.count);

  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  assert.ok(minY > 0.85, `Expected crown vertices above shaft (minY=${minY})`);
  assert.ok(maxY > crown.center.y + 0.18, `Expected plump dome height (maxY=${maxY})`);

  const sample = crown.sampleSurface(Math.PI * 0.35, 0.7);
  assert.ok(Number.isFinite(sample.position.x) && Number.isFinite(sample.position.y));
  assert.ok(Math.abs(sample.normal.length() - 1) < 1e-4, 'Expected unit-length surface normal');

  const outward = sample.position.clone().sub(crown.center);
  assert.ok(sample.normal.dot(outward) > 0, 'Expected outward-facing surface normal');

  crown.geometry.dispose();
});

test('buildSprinkleMatrices places all 120 sprinkles strictly on the top filling crown', () => {
  const curve = createChurroCurve();
  const crown = createFillingCrownSurface(curve);
  const matrices = buildSprinkleMatrices(crown, 120);

  assert.equal(matrices.length, 120);

  const pos = new THREE.Vector3();
  for (let i = 0; i < matrices.length; i++) {
    pos.setFromMatrixPosition(matrices[i]);
    const distFromCenter = pos.distanceTo(crown.center);
    assert.ok(pos.y > 0.85, `Sprinkle ${i} escaped onto churro shaft (y=${pos.y.toFixed(3)})`);
    assert.ok(
      distFromCenter > 0.18 && distFromCenter < 0.62,
      `Sprinkle ${i} at unexpected distance ${distFromCenter.toFixed(3)} from crown center`
    );
  }

  crown.geometry.dispose();
});

test('getChispitasShortSuffix and buildChurroVariant map all chispitas options cleanly', () => {
  assert.equal(getChispitasShortSuffix('sin-chispitas'), null);
  assert.equal(getChispitasShortSuffix('colores'), 'Colores');
  assert.equal(getChispitasShortSuffix('chocolate'), 'Chocolate');

  assert.deepEqual(buildChurroVariant('relleno-manjar', 'Relleno Manjar', true, 'sin-chispitas'), {
    id: 'relleno-manjar',
    nombre: 'Relleno Manjar',
  });
  assert.deepEqual(buildChurroVariant('relleno-manjar', 'Relleno Manjar', true, 'colores'), {
    id: 'relleno-manjar--colores',
    nombre: 'Relleno Manjar · Chispitas de colores',
  });
  assert.deepEqual(buildChurroVariant('relleno-nutella', 'Relleno Nutella', true, 'chocolate'), {
    id: 'relleno-nutella--chocolate',
    nombre: 'Relleno Nutella · Chispitas de chocolate',
  });
});
