import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeLolaGdr } from '../lib-esm/planetary/elevation/index.js';
import { getOfficialElevationProduct } from '../lib-esm/planetary/catalog/index.js';

const label = `PDS_VERSION_ID = "PDS3"
DATA_SET_ID = "LRO-L-LOLA-4-GDR-V1.0"
PRODUCT_VERSION_ID = "V2.0"
PRODUCT_ID = "SLDEM_TEST"
FILE_NAME = "SLDEM_TEST.IMG"
LINES = 2
LINE_SAMPLES = 2
SAMPLE_TYPE = PC_REAL
SAMPLE_BITS = 32
UNIT = KILOMETER
SCALING_FACTOR = 1
OFFSET = 1737.4
MAP_PROJECTION_TYPE = "SIMPLE CYLINDRICAL"
POSITIVE_LONGITUDE_DIRECTION = EAST
MAXIMUM_LATITUDE = 60
MINIMUM_LATITUDE = -60
WESTERNMOST_LONGITUDE = 0
EASTERNMOST_LONGITUDE = 360
COORDINATE_SYSTEM_NAME = "MEAN EARTH/POLAR AXIS OF DE421"
END`;

test('decodes SLDEM float32 kilometres and refuses extrapolation past coverage', () => {
  const data = new ArrayBuffer(16);
  const view = new DataView(data);
  [-1.25, 0.5, 2, 4].forEach((v, i) => view.setFloat32(i * 4, v, true));
  const { field } = decodeLolaGdr(label, data);
  assert.equal(field.metadata.referenceRadiusM, 1737400);
  assert.deepEqual(field.sampleDirection(Math.PI / 3, Math.PI / 2), { valid: true, elevationM: -1250, radiusM: 1736150 });
  assert.equal(field.sampleDirection(Math.PI / 2, 0).elevationM, 1312.5);
  assert.deepEqual(field.sampleDirection(0, 0), { valid: false });
  assert.deepEqual(field.sampleDirection(Math.PI, 0), { valid: false });
  assert.throws(() => decodeLolaGdr(label, new ArrayBuffer(8)), /byte length/);
  assert.throws(() => decodeLolaGdr(label.replace('KILOMETER', 'UNKNOWN'), data), /unit/);
});

test('catalog identifies the official regional 128 ppd product', () => {
  const product = getOfficialElevationProduct('moon-sldem2015-128');
  assert.equal(product.coverage, 'regional');
  assert.equal(product.assets.byteLength, 46080 * 15360 * 4);
  assert.equal(product.metadata.referenceRadiusM, 1737400);
});
