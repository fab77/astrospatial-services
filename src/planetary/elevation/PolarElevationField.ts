import { healpixDirectionToCanonical } from './coordinates.js';
import type { ElevationField, ElevationMetadata, ElevationSample, ElevationSamplingOptions } from './types.js';

export interface PolarElevationFieldOptions {
  metadata: ElevationMetadata;
  hemisphere: 'north' | 'south';
  width: number;
  height: number;
  values: ArrayLike<number>;
  /** Bounding edges in projected metres: west, south, east, north. */
  bounds: readonly [number, number, number, number];
  noDataValue?: number;
}

/** Spherical polar stereographic, central meridian 0, scale 1 at the pole. */
export function polarStereographicXY(thetaRad: number, phiRad: number,
  hemisphere: 'north' | 'south', radiusM: number): [number, number] {
  const { latitudeRad, longitudeRad } = healpixDirectionToCanonical(thetaRad, phiRad);
  const sign = hemisphere === 'north' ? 1 : -1;
  const rho = 2 * radiusM * Math.tan((Math.PI / 2 - sign * latitudeRad) / 2);
  return [rho * Math.sin(longitudeRad), -sign * rho * Math.cos(longitudeRad)];
}

/** North-up projected raster, with pixel-centre registration and heights in metres. */
export class PolarElevationField implements ElevationField {
  readonly metadata: ElevationMetadata;
  constructor(private readonly grid: PolarElevationFieldOptions) {
    this.metadata = grid.metadata;
    if (!this.metadata.referenceRadiusM || grid.values.length !== grid.width * grid.height ||
        grid.width < 1 || grid.height < 1 || !grid.bounds.every(Number.isFinite) ||
        grid.bounds[2] <= grid.bounds[0] || grid.bounds[3] <= grid.bounds[1]) {
      throw new RangeError('Invalid polar elevation grid');
    }
  }

  sampleDirection(thetaRad: number, phiRad: number,
    options: ElevationSamplingOptions = {}): ElevationSample {
    const latitude = healpixDirectionToCanonical(thetaRad, phiRad).latitudeRad;
    const sign = this.grid.hemisphere === 'north' ? 1 : -1;
    if (sign * latitude < Math.PI / 3 - 1e-12) return { valid: false };
    const [x, y] = polarStereographicXY(thetaRad, phiRad, this.grid.hemisphere,
      this.metadata.referenceRadiusM!);
    const [west, south, east, north] = this.grid.bounds;
    if (x < west || x > east || y < south || y > north) return { valid: false };
    const column = (x - west) * this.grid.width / (east - west) - 0.5;
    const row = (north - y) * this.grid.height / (north - south) - 0.5;
    const read = (c: number, r: number): number | undefined => {
      if (c < 0 || c >= this.grid.width || r < 0 || r >= this.grid.height) return undefined;
      const v = this.grid.values[r * this.grid.width + c];
      return Number.isFinite(v) && v !== this.grid.noDataValue ? v : undefined;
    };
    let elevationM: number | undefined;
    if (options.interpolation === 'nearest') {
      elevationM = read(Math.round(column), Math.round(row));
    } else {
      const c = Math.floor(column), r = Math.floor(row);
      const dx = column - c, dy = row - r;
      const samples = [
        [read(c, r), (1 - dx) * (1 - dy)], [read(c + 1, r), dx * (1 - dy)],
        [read(c, r + 1), (1 - dx) * dy], [read(c + 1, r + 1), dx * dy],
      ] as const;
      let sum = 0, weights = 0;
      for (const [value, weight] of samples) {
        if (value !== undefined && weight > 0) { sum += value * weight; weights += weight; }
      }
      if (weights > 0) elevationM = sum / weights;
    }
    return elevationM === undefined ? { valid: false } :
      { valid: true, elevationM, radiusM: this.metadata.referenceRadiusM! + elevationM };
  }
}
