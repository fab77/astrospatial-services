import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PolarElevationField, polarStereographicXY } from '../lib-esm/planetary/elevation/index.js';
import { OFFICIAL_ELEVATION_PRODUCTS } from '../lib-esm/planetary/catalog/index.js';

const R = 1737400;
test('polar stereographic axes and scale at north and south poles', () => {
  const theta = Math.PI / 180;
  const rho = 2 * R * Math.tan(theta / 2);
  const [nx, ny] = polarStereographicXY(theta, 0, 'north', R);
  const [sx, sy] = polarStereographicXY(Math.PI - theta, 0, 'south', R);
  assert.ok(Math.abs(nx) < 1e-8 && Math.abs(ny + rho) < 1e-8);
  assert.ok(Math.abs(sx) < 1e-8 && Math.abs(sy - rho) < 1e-8);
  const [east, y] = polarStereographicXY(theta, Math.PI / 2, 'north', R);
  assert.ok(Math.abs(east - rho) < 1e-8 && Math.abs(y) < 1e-8);
});
test('polar pixel-centre sampling, radius and coverage', () => {
  const field = new PolarElevationField({ metadata: OFFICIAL_ELEVATION_PRODUCTS.moonLolaAdjustedNorth240.metadata,
    hemisphere: 'north', width: 2, height: 2, bounds: [-240, -240, 240, 240],
    values: new Float32Array([10, 20, 30, 40]) });
  assert.equal(field.sampleDirection(0, 0).elevationM, 25);
  assert.equal(field.sampleDirection(0, 1).radiusM, R + 25);
  assert.equal(field.sampleDirection(Math.PI / 2, 0).valid, false);
  assert.equal(field.sampleDirection(Math.PI / 8, 0).valid, false);
});
