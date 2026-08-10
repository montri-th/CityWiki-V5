#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qa = path.join(release, 'qa')
const ids = ['69a601ac-60e6-4ff4-88b9-6796a44c0245', 'a1d60bff-12fb-4f3d-b2fa-003ed33a8302', '480e6366-8541-475f-b870-e921280f6964', '1988837c-fea3-40c7-b465-de9c8629ec45', '5d7a1552-a57c-4710-90dd-e7c6e259e71c']
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const projectSourceFiles = {
  mayV2: { file: path.resolve(root, "../sources/May's CityWiki prompt v2.0.md"), expectedSha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579' },
  cityWikiV24: { file: path.resolve(root, '../sources/CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md'), expectedSha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4' },
  productBriefV03: { file: path.resolve(root, '../sources/Product_Brief_CityWiki_v0_3.md'), expectedSha256: '8a1348be6a24091a24a2f67a27ae9a5c9e28ef72254d25b663434c007e941df0' },
  jsonImplementationPlan: { file: path.resolve(root, '../sources/CityWiki_JSON_Implementation_Plan.md'), expectedSha256: '023f8547b965164f148931d66de579c367e90c383aac7a74750cee7286aee5b4' },
  cityWikiDesignSystemV10: { file: path.resolve(root, '../sources/landometer_citywiki_design_system_v1_0_charming_voice_integrated(1).md'), expectedSha256: '19288fb8b68c57d69eefc85984ade84f8bdd350fa544504bad067e314483889a' },
  jsonOutputAddendumV1: { file: path.resolve(root, '../sources/CityWiki_JSON_Output_Addendum_v1.md'), expectedSha256: '65ee194d5a6615c5bc940f2d1171ee362623c931997c404d6eb4375b9077cc96' },
}

const promptSourceBindings = Object.fromEntries(await Promise.all(Object.entries(projectSourceFiles).map(async ([bindingId, binding]) => {
  const digest = sha256(await readFile(binding.file))
  if (digest !== binding.expectedSha256) throw new Error(`C14 Project Source ${bindingId} SHA mismatch: ${digest}`)
  return [bindingId, { path: path.relative(root, binding.file), sha256: digest }]
})))

const testRun = spawnSync(process.execPath, ['--test', path.join(root, 'tests/c14-entity-resolution-contract.test.mjs')], { cwd: root, encoding: 'utf8' })
if (testRun.status !== 0) throw new Error(`C14 tests failed: ${testRun.stderr || testRun.stdout}`)
const audit = await load(path.join(qa, 'wave-c14-audit-summary.json'))
if (audit.mechanicalChecksPassed !== true || audit.publicationAuthorized !== false || audit.safeToPromote !== false) throw new Error('C14 mechanical audit is not in the required fail-closed PASS state')
const independent = await load(path.join(qa, 'wave-c14-independent-exact-prose-review.json'))
if (independent.passed !== true || independent.independentPassClaim !== true || independent.reviewedLocaleCount !== 5) throw new Error('C14 independent exact-prose review is absent or not a five-locale PASS')
const localeFiles = ids.map((id) => path.join(release, 'locales', `${id}.json`))
const locales = await Promise.all(localeFiles.map(async (file) => {
  const bytes = await readFile(file)
  const page = JSON.parse(bytes)
  return { localeId: page.locale.localeId, slug: page.locale.slug, outputType: page.status.outputType, path: path.relative(release, file), sha256: sha256(bytes), bytes: bytes.length }
}))
const handoff = {
  schemaVersion: 'citywiki-wave-c14-checksummed-handoff-v1',
  releaseId: path.basename(release),
  generatedAt: new Date().toISOString(),
  cohort: 'C14',
  localeCount: 5,
  distribution: { entity_resolution_pack: 4, source_limited_planning_draft: 1 },
  policy: { activationStatus: 'not_active', indexPolicy: 'noindex', publicationAuthorized: false, safeToPromote: false },
  promptAndContractBindings: {
    mayV2Sha256: promptSourceBindings.mayV2.sha256,
    cityWikiV24Sha256: promptSourceBindings.cityWikiV24.sha256,
    productBriefV03Sha256: promptSourceBindings.productBriefV03.sha256,
    jsonImplementationPlanSha256: promptSourceBindings.jsonImplementationPlan.sha256,
    cityWikiDesignSystemV10Sha256: promptSourceBindings.cityWikiDesignSystemV10.sha256,
    jsonOutputAddendumV1Sha256: promptSourceBindings.jsonOutputAddendumV1.sha256,
    projectSourceFiles: promptSourceBindings,
    buildManifestSha256: sha256(await readFile(path.join(qa, 'wave-c14-build-manifest.json'))),
    projectSourceBindingAuditSha256: sha256(await readFile(path.join(qa, 'wave-c14-project-source-binding-audit.json'))),
    c14EntityNoticingRespectEvidenceSha256: sha256(await readFile(path.join(release, 'contracts/c14-entity-noticing-respect-evidence-v1.json'))),
  },
  evidencePolicy: 'Project Source provides the governing product and editorial truth. Locale Insight and supplied geometry guide contextual search and containment only; public factual claims still require opened, traceable supporting sources at the correct grain.',
  auditSummarySha256: sha256(await readFile(path.join(qa, 'wave-c14-audit-summary.json'))),
  independentReviewSha256: sha256(await readFile(path.join(qa, 'wave-c14-independent-exact-prose-review.json'))),
  locales,
}
const output = path.join(qa, 'wave-c14-sha256-handoff.json')
await writeFile(output, serialize(handoff), 'utf8')
await writeFile(path.join(qa, 'wave-c14-sha256-handoff.sha256'), `${sha256(await readFile(output))}  ${path.basename(output)}\n`, 'utf8')
console.log(JSON.stringify({ output, sha256: sha256(await readFile(output)), localeCount: locales.length }, null, 2))
