# CityWiki V5

CityWiki V5 is a **noindex review prototype** for evaluating how CityWiki can help a place-curious visitor understand a Bangkok locale before deciding where to go, what to notice, and how to visit with respect.

## Review boundary

- The site may consume only the `citywiki-adaptive-public-locale-v2` public projection.
- Every locale remains `publicationAuthorized: false` and `indexPolicy: noindex` until a separate promotion decision.
- Source-limited pages show only supported modules. Entity-resolution and field-verification records remain status packs, not visitor guides.
- Internal research context, generated Locale Insight soul/persona/daypart material, raw WKT, Drive identifiers, and source hashes must never be included in the deployed artifact.
- Locale geometry is the current Locale Insight reference boundary for CityWiki; it is not an administrative, cadastral, or legal boundary.

## Local verification

```sh
npm ci
CITYWIKI_BASE_PATH=/CityWiki-V5/ npm test
CITYWIKI_BASE_PATH=/CityWiki-V5/ CITYWIKI_SITE_ORIGIN=https://montri-th.github.io npm run build
```

The deployable artifact is `dist/client`. The Pages workflow also rejects a build unless it contains exactly 100 adaptive-v2 locale JSON files, every rendered HTML page is `noindex`, and the public projection contains no empty placeholders or internal Locale Insight fields.

## GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` builds for the project path `/CityWiki-V5/` and deploys the verified `dist/client` artifact. Before the first deployment, an administrator must select **GitHub Actions** as the Pages publishing source in repository settings.

Expected review URL: <https://montri-th.github.io/CityWiki-V5/>

## Indexing and access limitation

Every HTML entry point carries `noindex,nofollow,noarchive`, and the application does not emit sitemap or social-discovery metadata. GitHub project Pages cannot set an `X-Robots-Tag` header on JSON or GeoJSON responses, and `/CityWiki-V5/robots.txt` is not the origin-level `/robots.txt`. The public repository and its data assets therefore remain publicly accessible even though the reader pages are noindex. This deployment is a governed review surface, not a privacy or access-control boundary.
