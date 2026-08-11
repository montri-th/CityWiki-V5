# CityWiki V5

CityWiki V5 is a **noindex review prototype** for evaluating how CityWiki can help a place-curious visitor understand a Bangkok locale before deciding where to go, what to notice, and how to visit with respect.

## Review boundary

- The site may consume only the `citywiki-adaptive-public-locale-v2` public projection.
- Every locale remains `publicationAuthorized: false` and `indexPolicy: noindex` until a separate promotion decision.
- Source-limited pages show only supported modules. Entity-resolution and field-verification records remain status packs, not visitor guides.
- Unredacted internal research context, generated Locale Insight soul/persona/daypart material, raw WKT, Drive identifiers, and source hashes must never be included in the deployed artifact. The repository-only `research-data/` export is share-safe, is not imported by the application, and must not be copied into `public/` or `dist/`.
- Locale geometry is the current Locale Insight reference boundary for CityWiki; it is not an administrative, cadastral, or legal boundary.
- Locale geometry is drawn as a separate reviewed overlay on OpenFreeMap's Positron (light) or Dark (dark) MapLibre basemap. The initial theme follows the reader's system setting; using the existing theme control creates a persistent user override.
- If the external basemap cannot load, the reader falls back to the validated boundary shape instead of substituting another line or map provider.

## Local verification

```sh
npm ci
npm test
CITYWIKI_BASE_PATH=/CityWiki-V5/ CITYWIKI_SITE_ORIGIN=https://montri-th.github.io npm run build
```

`npm test` (also available as `npm run test:release`) is the clean-checkout gate used by GitHub Pages. It also verifies the committed share-safe research export. `npm run test:research` additionally checks the local governed research workspace under `working/`; that workspace contains generated/internal evidence, stays untracked, and is not part of the deployable repository.

The deployable artifact is `dist/client`. The Pages workflow also rejects a build unless it contains exactly 100 adaptive-v2 locale JSON files, every rendered HTML page is `noindex`, and the public projection contains no empty placeholders or internal Locale Insight fields.

## Team research ledgers

The repository-only [`research-data/`](research-data/) folder contains the share-safe historical research ledgers, all preserved selected/unselected search observations, current evidence-source crosswalks, and image/media candidate dispositions for the team to continue the work. Start with [`research-data/README.md`](research-data/README.md), then run:

```sh
npm run research:build
npm run research:verify
```

The historical ledgers are not current publication authority. Current evidence use and current hero selection are anchored to the committed public release, while `manifest.json` and `checksums.sha256` make the export independently verifiable.

## GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` builds for the project path `/CityWiki-V5/` and deploys the verified `dist/client` artifact. Before the first deployment, an administrator must select **GitHub Actions** as the Pages publishing source in repository settings.

Expected review URL: <https://montri-th.github.io/CityWiki-V5/>

## Indexing and access limitation

Every HTML entry point carries `noindex,nofollow,noarchive`, and the application does not emit sitemap or social-discovery metadata. GitHub project Pages cannot set an `X-Robots-Tag` header on JSON or GeoJSON responses, and `/CityWiki-V5/robots.txt` is not the origin-level `/robots.txt`. The public repository and its data assets therefore remain publicly accessible even though the reader pages are noindex. This deployment is a governed review surface, not a privacy or access-control boundary.
