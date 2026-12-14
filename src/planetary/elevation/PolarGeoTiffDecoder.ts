import { ServiceError } from '../../core/ServiceError.js';
import type { OfficialElevationProduct } from '../catalog/OfficialElevationCatalog.js';
import { PolarElevationField } from './PolarElevationField.js';

export interface DecodedPolarGeoTiff {
  field: PolarElevationField;
  width: number;
  height: number;
}

/** Only the curated spherical, pole-centred lunar DEMs are supported. */
export async function decodePolarGeoTiff(product: OfficialElevationProduct,
  data: ArrayBuffer | ArrayBufferView): Promise<DecodedPolarGeoTiff> {
  if (product.assets.format !== 'POLAR_GEOTIFF') throw new TypeError('Expected polar GeoTIFF product');
  const { fromArrayBuffer } = await import('geotiff');
  const buffer = data instanceof ArrayBuffer ? data :
    new Uint8Array(data.buffer, data.byteOffset, data.byteLength).slice().buffer;
  const tiff = await fromArrayBuffer(buffer);
  const image = await tiff.getImage();
  const keys = image.getGeoKeys();
  if (!keys) throw new ServiceError('INVALID_RESPONSE', 'Missing polar GeoTIFF CRS keys');
  const [west, south, east, north] = image.getBoundingBox();
  const [sx, sy] = image.getResolution();
  const width = image.getWidth(), height = image.getHeight();
  const hemisphere = product.assets.hemisphere;
  const sign = hemisphere === 'north' ? 1 : -1;
  const near = (value: number, expected: number) => Math.abs(value - expected) < 1e-5;
  // Reject a different projection rather than silently sampling the wrong hemisphere or datum.
  // GeoTIFF custom CRS keys may use the natural origin or straight vertical pole longitude.
  const centralMeridian = keys.ProjStraightVertPoleLongGeoKey ?? keys.ProjNatOriginLongGeoKey ?? keys.ProjCenterLongGeoKey;
  const originLatitude = keys.ProjNatOriginLatGeoKey ?? keys.ProjCenterLatGeoKey;
  const scale = keys.ProjScaleAtNatOriginGeoKey ?? keys.ProjScaleAtCenterGeoKey;
  const radius = keys.GeogSemiMajorAxisGeoKey;
  const minorRadius = keys.GeogSemiMinorAxisGeoKey;
  if (keys.ProjCoordTransGeoKey !== 15 || centralMeridian === undefined ||
      !near(centralMeridian, 0) || originLatitude === undefined || !near(originLatitude, sign * 90) ||
      (scale !== undefined && !near(scale, 1)) ||
      radius === undefined || !near(radius, product.metadata.referenceRadiusM!) ||
      (minorRadius !== undefined && !near(minorRadius, radius)) ||
      (keys.ProjLinearUnitsGeoKey !== undefined && keys.ProjLinearUnitsGeoKey !== 9001) ||
      (keys.GTRasterTypeGeoKey !== undefined && keys.GTRasterTypeGeoKey !== 1) ||
      (keys.ProjFalseEastingGeoKey ?? 0) !== 0 || (keys.ProjFalseNorthingGeoKey ?? 0) !== 0 ||
      !(sx > 0 && sy < 0) || !near(sx, product.pixelScaleM) || !near(-sy, product.pixelScaleM) ||
      !near(east - west, width * sx) || !near(north - south, -height * sy) ||
      Math.abs(west + east) > sx || Math.abs(south + north) > -sy ||
      image.getSamplesPerPixel() !== 1) {
    throw new ServiceError('INVALID_RESPONSE', `Unsupported polar GeoTIFF geometry: ${JSON.stringify(keys)}`);
  }
  const values = await image.readRasters({ samples: [0], interleave: true });
  if (Array.isArray(values)) throw new ServiceError('INVALID_RESPONSE', 'Expected interleaved single-band raster');
  const noData = image.getGDALNoData();
  const field = new PolarElevationField({ metadata: product.metadata, hemisphere, width, height,
    values, bounds: [west, south, east, north], noDataValue: noData ?? undefined });
  return { field, width, height };
}
