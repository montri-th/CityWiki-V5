# Rights, attribution, and boundary notice

This repository is publicly viewable, but public visibility does not grant a blanket licence to reuse its contents.

## CityWiki and Landometer materials

Unless a file states otherwise, no licence is granted for the CityWiki application code, editorial writing, data compilation, Landometer name, logos, or other brand assets. All applicable rights are reserved by their respective owners.

## Photographs and other media

The review prototype references only hero images whose locale JSON records `usageRightsStatus: "confirmed_reusable"`. Each relevant page and JSON document records the image credit, source URL, and licence URL. Reusers must follow each asset's own terms, including attribution and share-alike requirements where applicable.

The absence of a hero image is intentional. The application does not borrow an image from another locale or generate a placeholder.

## Locale reference boundaries

The GeoJSON files are CityWiki/Locale Insight reference boundaries for exploring and reviewing a locale. They are not administrative, cadastral, or legal boundaries, and community perceptions of a locale may differ.

The boundary geometry is published as a review asset. Its availability does not authorize the associated locale page as verified editorial content and must not be used to make legal or authoritative containment claims. The three records marked `REGENERATE_REQUIRED` are shape-review cases only.

## Interactive basemaps

The locale map uses MapLibre GL JS with the OpenFreeMap public tile service. The light basemap is OpenFreeMap **Positron**, forked from [openmaptiles/positron-gl-style](https://github.com/openmaptiles/positron-gl-style). The dark basemap is OpenFreeMap **Dark**, forked from [openmaptiles/dark-matter-gl-style](https://github.com/openmaptiles/dark-matter-gl-style). The upstream styles carry BSD 3-Clause code terms and CC BY design terms; OpenFreeMap's style repository is MIT-licensed. Map data comes from OpenStreetMap through the OpenMapTiles schema.

The interactive map keeps the provider and data attribution supplied by OpenFreeMap visible in the map control. The CityWiki boundary is a separate GeoJSON overlay; the basemap does not validate, expand, or otherwise change its meaning.

## Research-export discovery records

The repository-only `research-data/` export contains a small number of derived OpenStreetMap/Overpass discovery receipts. OpenStreetMap data is © OpenStreetMap contributors and is available under the Open Database License (ODbL). The export does not include raw Overpass tiles or a bulk OSM extract. Candidate records are research observations, not verified entrances, legal boundaries, or public routes.

Media-candidate rows preserve source, creator, and licence metadata where it was available. Inclusion as a research candidate or evidence source does not itself grant display rights; only assets that independently satisfy the recorded rights, spatial, crop, privacy, dignity, currentness, and story-fit gates may be projected.

## Software dependencies

Third-party packages remain subject to their own licences. See `package.json`, `package-lock.json`, and each package's licence for details.
