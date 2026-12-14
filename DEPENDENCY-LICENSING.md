# Astrospatial Services Dependency Licensing

Astrospatial Services is dual-licensed under AGPL-3.0-only or a separate commercial license (see LICENSE.md).

## Runtime dependencies

- AstroSpatial Core (`^0.5.0`, AGPL-3.0-only or separate commercial license)
  provides shared scientific types and utilities.
- `@xmldom/xmldom` (MIT) is used for XML parsing.
- `geotiff` (MIT) is used to decode the curated lunar polar GeoTIFF products.

The service also uses the host's standard `fetch` and `AbortSignal` APIs.
See `package-lock.json` for resolved versions and declared transitive licenses.
These declarations are a technical inventory, not a legal compatibility opinion.

## Development dependencies

- TypeScript (Apache-2.0) is used for building the package.
- `@types/node` (MIT) provides Node.js type declarations.
