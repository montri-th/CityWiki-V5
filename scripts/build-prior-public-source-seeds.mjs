import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const repoRoot = process.cwd()
const priorReleaseId = 'citywiki-bangkok-top100-adaptive-v2-2026-08-09'
const priorLocalesDir = path.join(repoRoot, 'dist', 'client', 'data', 'releases', priorReleaseId, 'locales')
const outputFile = path.join(
  repoRoot,
  'working',
  'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
  'inputs',
  'prior-public-source-seeds.json',
)

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const files = (await readdir(priorLocalesDir)).filter((name) => name.endsWith('.json')).sort()
const locales = []

for (const fileName of files) {
  const raw = await readFile(path.join(priorLocalesDir, fileName))
  const page = JSON.parse(raw)
  locales.push({
    rank: page.locale.rank,
    localeId: page.locale.localeId,
    slug: page.locale.slug,
    name: page.locale.name,
    priorProjectionSha256: sha256(raw),
    seedCount: page.evidence?.sources?.length ?? 0,
    seeds: (page.evidence?.sources ?? []).map((source) => ({
      priorId: source.id,
      publisher: source.publisher,
      title: source.title,
      url: source.url,
      priorSupportNote: source.supports,
      priorAccessed: source.accessed,
      reuseStatus: 'discovery_only_requires_canonical_reopen_and_claim_reverification',
    })),
  })
}

locales.sort((a, b) => a.rank - b.rank)
const seedCount = locales.reduce((sum, locale) => sum + locale.seedCount, 0)
const output = {
  schemaVersion: 'citywiki-prior-public-source-seeds-v1',
  generatedAt: '2026-08-09',
  priorReleaseId,
  localeCount: locales.length,
  seedCount,
  policy: {
    authority: 'discovery_only',
    mayNotSupportPublicClaimsWithoutReopening: true,
    snippetsMayNotBePromoted: true,
    requiredBeforeReuse: [
      'open the exact canonical page',
      'record a truthful retrieval result and retrieval date',
      'inspect the page body or primary document',
      'map only the proposition actually supported',
      'apply freshness and source-grade rules from release-contract.json',
    ],
  },
  locales,
}

await writeFile(outputFile, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ outputFile, localeCount: locales.length, seedCount }, null, 2))
