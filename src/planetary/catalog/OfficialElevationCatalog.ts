import type { ElevationMetadata } from '../elevation/types.js';

export interface OfficialElevationProduct {
  id: string;
  title: string;
  coverage: 'global' | 'regional';
  pixelScaleM: number;
  assets: {
    dataUrl: string;
    labelUrl: string;
    format: 'PDS3_IMG';
    byteLength: number;
  } | {
    dataUrl: string;
    format: 'POLAR_GEOTIFF';
    hemisphere: 'north' | 'south';
    byteLength?: number;
  };
  metadata: ElevationMetadata;
}

const LOLA_LDEM_64_BASE_URL = 'https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/cylindrical/img';

const SLDEM2015_BASE_URL = 'https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/sldem2015/global/float_img';
const SLDEM2015_NAME = 'sldem2015_128_60s_60n_000_360_float';

function adjustedPolarProduct(hemisphere: 'north' | 'south'): OfficialElevationProduct {
  const north = hemisphere === 'north';
  const name = `LDEM_60${north ? 'N' : 'S'}_240MPP_ADJ.TIF`;
  const dataUrl = `https://pgda.gsfc.nasa.gov/data/${north ? 'LOLA_20mpp_NP' : 'LOLA_20mpp'}/${name}`;
  return {
    id: `moon-lola-adjusted-${hemisphere}-240`,
    title: `LOLA adjusted ${hemisphere} polar DEM 240 m/pixel`,
    coverage: 'regional',
    pixelScaleM: 240,
    assets: { dataUrl, format: 'POLAR_GEOTIFF', hemisphere },
    metadata: {
      body: 'moon', frame: 'MEAN EARTH/POLAR AXIS OF DE421',
      latitudeType: 'planetocentric', longitudeDirection: 'east', longitudeDomain: '0_360',
      verticalDatum: 'reference sphere 1737400 m', verticalUnit: 'm', referenceRadiusM: 1_737_400,
      sourceProductId: name, sourceUrl: dataUrl, version: 'ADJ',
      citation: north
        ? 'NASA GSFC PGDA, Large-Scale Roughness Properties of the Lunar Poles (product 98), adjusted LOLA north polar DEM.'
        : 'Barker et al. (2023), A New View of the Lunar South Pole from the Lunar Orbiter Laser Altimeter (LOLA), doi:10.3847/psj/acf3e1.',
    },
  };
}

/** Curated records are identifiers and provenance, not downloaded assets. */
export const OFFICIAL_ELEVATION_PRODUCTS = {
  moonLolaAdjustedNorth240: adjustedPolarProduct('north'),
  moonLolaAdjustedSouth240: adjustedPolarProduct('south'),
  moonSldem2015_128: {
    id: 'moon-sldem2015-128',
    title: 'SLDEM2015 LOLA/Kaguya 128 ppd (60S–60N)',
    coverage: 'regional',
    pixelScaleM: 236.901,
    assets: {
      dataUrl: `${SLDEM2015_BASE_URL}/${SLDEM2015_NAME}.img`,
      labelUrl: `${SLDEM2015_BASE_URL}/${SLDEM2015_NAME}.lbl`,
      format: 'PDS3_IMG',
      byteLength: 2_831_155_200,
    },
    metadata: {
      body: 'moon',
      frame: 'MEAN EARTH/POLAR AXIS OF DE421',
      latitudeType: 'planetocentric',
      longitudeDirection: 'east',
      longitudeDomain: '0_360',
      verticalDatum: 'reference sphere 1737400 m',
      verticalUnit: 'm',
      referenceRadiusM: 1_737_400,
      sourceProductId: 'SLDEM2015_128_60S_60N_000_360_FLOAT.IMG',
      sourceUrl: `${SLDEM2015_BASE_URL}/${SLDEM2015_NAME}.img`,
      version: 'V2.0',
      citation: 'Barker et al. (2016), A new lunar digital elevation model from the Lunar Orbiter Laser Altimeter and SELENE Terrain Camera, Icarus 273, 346–355; NASA PDS.',
    },
  },
  moonLolaLdem64: {
    id: 'moon-lro-lola-ldem-64',
    title: 'LRO LOLA LDEM_64 global shape map',
    coverage: 'global',
    pixelScaleM: 473.802,
    assets: {
      dataUrl: `${LOLA_LDEM_64_BASE_URL}/ldem_64.img`,
      labelUrl: `${LOLA_LDEM_64_BASE_URL}/ldem_64.lbl`,
      format: 'PDS3_IMG',
      byteLength: 530_841_600,
    },
    metadata: {
      body: 'moon',
      frame: 'IAU Moon body-fixed',
      latitudeType: 'planetocentric',
      longitudeDirection: 'east',
      longitudeDomain: '0_360',
      verticalDatum: 'LOLA reference sphere',
      verticalUnit: 'm',
      referenceRadiusM: 1_737_400,
      sourceProductId: 'LDEM_64.IMG',
      sourceUrl: `${LOLA_LDEM_64_BASE_URL}/ldem_64.img`,
      version: 'LRO-L-LOLA-4-GDR-V1.0',
      checksum: '1c4958699d4cffd7e777d51421b6044bba300aa0bef286a544309efb082cdbd6',
      citation: 'Lunar Orbiter Laser Altimeter (LOLA) Science Team, LRO LOLA RDR and GDR products, NASA Planetary Data System.',
    },
  },
} as const satisfies Record<string, OfficialElevationProduct>;

export function getOfficialElevationProduct(id: string): OfficialElevationProduct | undefined {
  return Object.values(OFFICIAL_ELEVATION_PRODUCTS).find((product) => product.id === id);
}
