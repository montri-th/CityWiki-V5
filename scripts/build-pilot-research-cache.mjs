import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const workspaceRoot = path.resolve(projectRoot, '..')
const pilotRoot = path.join(
  workspaceRoot,
  'CityWiki',
  'data-internal',
  'drive-research',
  'citywiki-pilot-review-share-safe-v1',
)
const previewRoot = path.join(
  workspaceRoot,
  'CityWiki',
  'data-internal',
  'drive-research',
  'citywiki-internal-preview-run-v1',
  'locales',
)
const outputRoot = path.join(
  projectRoot,
  'working',
  'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
  'inputs',
  'pilot-cache',
)
const hash = (value) => createHash('sha256').update(value).digest('hex')
const load = async (name) => JSON.parse(await readFile(path.join(pilotRoot, name), 'utf8'))

const summary = await load('pilot-review-summary-share-safe-v1.json')
const sources = await load('pilot-public-source-candidates-share-safe-v1.json')
const media = await load('pilot-media-candidates-share-safe-v1.json')
const process = await load('pilot-research-process-share-safe-v1.json')
const prewriting = await load('pilot-prewriting-packs-share-safe-v1.json')

await mkdir(outputRoot, { recursive: true })
const outputs = []

for (const locale of summary.locales) {
  const previewFolder = `${String(locale.rank).padStart(3, '0')}-${locale.localeId}`
  let priorPreview = null
  try {
    priorPreview = JSON.parse(
      await readFile(path.join(previewRoot, previewFolder, 'internal-preview.json'), 'utf8'),
    )
  } catch {
    priorPreview = null
  }

  const output = {
    schemaVersion: 'citywiki-pilot-discovery-cache-v1',
    generatedAt: '2026-08-09',
    locale: {
      localeId: locale.localeId,
      rank: locale.rank,
      nameTh: locale.nameTh,
      nameEn: locale.nameEn,
    },
    classification: 'prior_research_discovery_cache_requires_revalidation',
    rules: [
      'Reopen every selected canonical URL and record a new retrieval date before support use.',
      'Recheck publication or update date, authority scope, independence group, and claim cap.',
      'Recheck every coordinate and boundary relation against the current Locale Insight geometry.',
      'Recheck operational claims against a current owner, operator, or authority page.',
      'Treat prior prose and previews as editorial hypotheses, never as factual authority or a phrase bank.',
      'Recheck media rights independently; source visibility is not display permission.',
    ],
    priorSummary: locale,
    sourceCandidates: sources.candidates.filter((item) => item.localeId === locale.localeId),
    mediaCandidates: media.candidates.filter((item) => item.localeId === locale.localeId),
    researchProcess:
      process.locales.find((item) => item.localeId === locale.localeId) ?? null,
    prewriting:
      prewriting.packs.find((item) => item.localeId === locale.localeId) ?? null,
    priorPreview,
  }

  const outputPath = path.join(outputRoot, `${locale.localeId}.json`)
  const bytes = `${JSON.stringify(output, null, 2)}\n`
  await writeFile(outputPath, bytes, 'utf8')
  outputs.push({
    localeId: locale.localeId,
    sourceCandidateCount: output.sourceCandidates.length,
    mediaCandidateCount: output.mediaCandidates.length,
    hasPrewriting: Boolean(output.prewriting),
    hasPriorPreview: Boolean(output.priorPreview),
    sha256: hash(bytes),
  })
}

if (outputs.length !== 12) {
  throw new Error(`Expected 12 pilot caches; wrote ${outputs.length}`)
}

console.log(JSON.stringify({ outputRoot, localeCount: outputs.length, outputs }))
