# Changelog

## Unreleased

## 0.5.0 — 2026-12-14

- Add SLDEM2015 128 ppd Float32 decoding and curated adjusted LOLA north/south
  polar GeoTIFF products (240 m/pixel).
- Add polar stereographic sampling through the common elevation-field API.
- Extend the public asset and decoded-result types to support both formats;
  consumers accessing format-specific properties must narrow the union.
- Support preallocated large binary downloads and cached files above 2 GiB.
- Update AstroSpatial Core to `^0.5.0` and add GeoTIFF.js.
- Validation (2026-12-14): repository tests with Core 0.4.4 and 0.5.0 and
  installed-candidate tests each returned 107 PASS, 1 opt-in live SKIP;
  all three new lunar raster smoke tests and the 3dhips consumer typecheck
  passed. These checks do not certify global coverage, scientific accuracy
  or cross-product continuity.

## 0.4.1

- Add canonical planetary elevation-field types and a global gridded sampler.
- Add HEALPix direction conversion, seam, pole, NoData and datum handling.
- Add an initial curated record for the official LRO LOLA global product.
- Add detached PDS3 label parsing and zero-copy LOLA LDEM decoding.
- Add cancellable binary acquisition and catalog-driven elevation loading.
- Add a Node-only atomic filesystem cache for large planetary products.
- Add an opt-in end-to-end verification against the official LOLA LDEM_64 asset.

## 0.4.0 — 2026-11-15

- Add Copernicus GWIS burnt-area perimeter queries with spatial, temporal and
  minimum-area filtering.
- Add Copernicus EMS Rapid Mapping activation and flood-layer discovery.
- Add bounded OpenStreetMap Overpass infrastructure queries with normalised
  Earth feature metadata.
- Export the new `earth/emergency` and `earth/openstreetmap` entry points and
  extend the `earth/wildfire` API.
- Document the Earth-observation service architecture, browser relay pattern
  and reproducible snapshot workflow.
- Add offline unit coverage for GWIS, CEMS Rapid Mapping and Overpass services.

## 0.1.0-snapshot

- Initial TypeScript ESM package foundation.
- CDS Sesame name resolution and HTTP transport.
- Offline unit tests and optional live test.
