#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qa = path.join(release, 'qa')
const ids = ['57ccce24-5da4-41c0-8bc3-9762993033c9', '6e33e929-aa4e-4a80-84ae-3518a455a198', 'f7a3d414-68df-4183-9f1a-cadbc938136b', '57ffb878-d940-4f19-a80d-8ea42546f2d2', 'ff834ac5-2cb7-4ca3-be9e-0585de208c9a']
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`

const auditFile = path.join(qa, 'wave-c12-audit-summary.json')
const reviewFile = path.join(qa, 'wave-c12-independent-exact-prose-review.json')
const audit = await load(auditFile)
if (audit.mechanicalChecksPassed !== true || audit.publicationAuthorized !== false || audit.safeToPromote !== false) throw new Error('C12 mechanical audit is not in the required fail-closed PASS state')
const review = await load(reviewFile)
if (review.passed !== true || review.independentPassClaim !== true || review.reviewedLocaleCount !== 5) throw new Error('C12 independent exact-prose review is absent or not a five-locale PASS')

const locales = await Promise.all(ids.map(async (localeId) => {
  const file = path.join(release, 'locales', `${localeId}.json`)
  const bytes = await readFile(file)
  const page = JSON.parse(bytes)
  return { localeId, rank: page.locale.rank, slug: page.locale.slug, outputType: page.status.outputType, path: path.relative(release, file), sha256: sha256(bytes), bytes: bytes.length }
}))
const handoff = {
  schemaVersion: 'citywiki-wave-c12-checksummed-handoff-v1',
  releaseId: path.basename(release),
  generatedAt: new Date().toISOString(),
  cohort: 'C12',
  localeCount: 5,
  distribution: { entity_resolution_pack: 2, field_verification_pack: 1, source_limited_planning_draft: 2 },
  policy: { activationStatus: 'not_active', indexPolicy: 'noindex', publicationAuthorized: false, safeToPromote: false },
  bindings: {
    buildManifestSha256: sha256(await readFile(path.join(qa, 'wave-c12-build-manifest.json'))),
    auditSummarySha256: sha256(await readFile(auditFile)),
    independentReviewSha256: sha256(await readFile(reviewFile)),
    c12ContractSha256: sha256(await readFile(path.join(release, 'contracts/c12-entity-noticing-respect-evidence-v1.json'))),
  },
  locales,
}
const output = path.join(qa, 'wave-c12-sha256-handoff.json')
await writeFile(output, serialize(handoff), 'utf8')
await writeFile(path.join(qa, 'wave-c12-sha256-handoff.sha256'), `${sha256(await readFile(output))}  ${path.basename(output)}\n`, 'utf8')
console.log(JSON.stringify({ output, sha256: sha256(await readFile(output)), localeCount: locales.length }, null, 2))
