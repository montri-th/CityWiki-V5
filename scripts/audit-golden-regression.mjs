import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const sourcesRoot = path.resolve(projectRoot, '..', 'sources')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const requestedLocaleIds = new Set(
  (process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length) || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
)
const explicitReportFile = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const reportFile = explicitReportFile
  ? path.resolve(projectRoot, explicitReportFile)
  : path.join(
      releaseRoot,
      'qa',
      requestedLocaleIds.size ? `golden-regression-audit-${[...requestedLocaleIds].join('-')}.json` : 'golden-regression-audit.json',
    )
const shingleLength = 14
const segmenter = new Intl.Segmenter('th', { granularity: 'word' })
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const normalize = (value) => String(value || '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim()
const tokens = (value) =>
  [...segmenter.segment(normalize(value))]
    .filter((segment) => segment.isWordLike)
    .map((segment) => segment.segment)
const shingles = (value, size = shingleLength) => {
  const words = tokens(value)
  const result = new Map()
  for (let index = 0; index <= words.length - size; index += 1) {
    const phrase = words.slice(index, index + size).join(' ')
    if (!result.has(phrase)) result.set(phrase, index)
  }
  return result
}
const nonCopyKeys = new Set([
  'id',
  'slug',
  'icon',
  'kind',
  'url',
  'publisher',
  'claimids',
  'sourceids',
  'claimrefs',
  'sourcerefs',
  'evidencestatus',
  'guidancestatus',
  'searchtype',
])
const isNonCopyKey = (key) => {
  const normalizedKey = key.toLowerCase()
  return nonCopyKeys.has(normalizedKey)
    || /(?:claim|source)(?:ids|refs)$/u.test(normalizedKey)
    || /(?:^|_)(?:claim|source|chapter|candidate|respect|noticing|faq)id$/u.test(normalizedKey)
}
const collectVisibleFields = (value, output = [], language = 'th') => {
  if (typeof value === 'string') {
    if (value.trim()) output.push(value)
    return output
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectVisibleFields(item, output, language))
    return output
  }
  if (!value || typeof value !== 'object') return output
  if (Object.hasOwn(value, 'th') || Object.hasOwn(value, 'en')) {
    collectVisibleFields(value[language] || value.th || value.en, output, language)
    return output
  }
  for (const [key, child] of Object.entries(value)) {
    if (isNonCopyKey(key)) continue
    collectVisibleFields(child, output, language)
  }
  return output
}
const collectReaderVisibleStrings = (story, language = 'th') => {
  const output = []
  const add = (value) => collectVisibleFields(value, output, language)
  add(story.eyebrow)
  add(story.thesis)
  add(story.quickAnswer)
  add(story.meta?.recommendedDuration)
  add(story.keyHighlights)
  add(story.heroMeta)
  add(story.facets)
  add(story.audience)
  add(story.opening)
  add(story.chapters)
  add(story.routeGuide)
  add(story.trip)
  add(story.respect)
  add(story.noticing)
  add(story.localSupport)
  add(story.bestTime)
  add(story.combineWith)
  add(story.faqs)
  add(story.aftertaste)
  add(story.review?.scopeNote)
  add(story.review?.limitations)
  for (const source of story.sources || []) add(source.note)
  add(story.hero?.alt)
  add(story.hero?.caption)
  add(story.featureImage?.alt)
  add(story.featureImage?.caption)
  return output
}
const fieldShingles = (strings) => {
  const result = new Map()
  for (const text of strings) {
    for (const [phrase, index] of shingles(text)) {
      if (!result.has(phrase)) result.set(phrase, { text, index })
    }
  }
  return result
}

const releaseContract = await loadJson(path.join(releaseRoot, 'release-contract.json'))
const goldenFiles = (await readdir(sourcesRoot))
  .filter((file) => /^May\d{2}.*\.txt$/i.test(file))
  .sort()
const golden = []
for (const filename of goldenFiles) {
  const text = await readFile(path.join(sourcesRoot, filename), 'utf8')
  golden.push({ filename, sha256: sha256(text), text, shingles: shingles(text) })
}
const goldenArtifactNames = goldenFiles.map((filename) => filename.replace(/\.txt$/i, ''))

let localeFiles = []
try {
  localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
    .filter((file) => file.endsWith('.json'))
    .filter((file) => requestedLocaleIds.size === 0 || requestedLocaleIds.has(file.replace(/\.json$/u, '')))
    .sort()
} catch {
  localeFiles = []
}

const issues = []
const summaries = []
const pages = []
const addIssue = (severity, code, localeId, detail = null) =>
  issues.push({ severity, code, localeId, detail })

for (const filename of localeFiles) {
  const page = await loadJson(path.join(releaseRoot, 'locales', filename))
  const localeId = page.locale?.localeId || filename.replace(/\.json$/, '')
  if (page.status?.outputType !== 'source_limited_planning_draft') continue

  const modules = page.body?.supportedModules || {}
  const story = outputDocumentToStory({
    document: page,
    entry: { localeId, slug: page.locale?.slug },
    language: 'th',
  })
  const readerStrings = collectReaderVisibleStrings(story, 'th')
  const readerShingles = fieldShingles(readerStrings)
  const prewriting = await loadJson(path.join(releaseRoot, 'research', localeId, 'prewriting.json'))
  const sourceLedgerText = await readFile(path.join(releaseRoot, 'research', localeId, 'source-ledger.json'), 'utf8')
  const inspectedArtifactText = `${JSON.stringify(page)}\n${sourceLedgerText}`.toLowerCase()
  const citesGoldenArtifact = goldenArtifactNames.some((artifactName) =>
    inspectedArtifactText.includes(artifactName.toLowerCase()),
  )
  if (citesGoldenArtifact) {
    addIssue('P0', 'INTERNAL_GOLDEN_SAMPLE_LEAK_OR_CITATION', localeId)
  }

  const goldenMatches = []
  for (const sample of golden) {
    const match = [...readerShingles.keys()].find((phrase) => sample.shingles.has(phrase))
    if (match) {
      goldenMatches.push({ sample: sample.filename, phrase: match })
      addIssue('P1', 'MEANINGFUL_PHRASE_OVERLAP_WITH_GOLDEN_SAMPLE', localeId, {
        sample: sample.filename,
        phrase: match,
        shingleLength,
      })
    }
  }

  const routeWithheld = modules.routeDraft?.routeWithheld === true
  const decisionChecks = {
    quickAnswer: Boolean(modules.identity?.quickAnswer?.trim()),
    goodFor: Boolean(modules.decision?.goodFor?.trim()),
    lessIdealFor: Boolean(modules.decision?.lessIdealFor?.trim()),
    mainFriction: Boolean(modules.decision?.mainFriction?.trim()),
    routeArrival: routeWithheld || Boolean(modules.routeDraft?.arrival?.trim()),
    routeTiming: routeWithheld || Boolean(modules.routeDraft?.timing?.trim()),
    routeFriction: routeWithheld || Boolean(modules.routeDraft?.friction?.trim()),
    faqFourToFive: (modules.faqDrafts || []).length >= 4 && (modules.faqDrafts || []).length <= 5,
    smallTrueThings: (prewriting.smallTrueThings || []).length >= releaseContract.readerReadyContract.smallTrueThingsMin,
    nonTransferableSentences:
      (prewriting.nonTransferableSentences || []).length >=
      releaseContract.readerReadyContract.nonTransferableSentencesMin,
  }
  const failedDecisionChecks = Object.entries(decisionChecks)
    .filter(([, passed]) => !passed)
    .map(([check]) => check)
  if (failedDecisionChecks.length) {
    addIssue('P0', 'GOLDEN_DECISION_JOB_REGRESSION', localeId, failedDecisionChecks)
  }

  pages.push({ localeId, readerStrings, shingles: readerShingles })
  summaries.push({
    localeId,
    routeWithheld,
    readerVisibleFieldCount: readerStrings.length,
    decisionChecks,
    goldenOverlapCount: goldenMatches.length,
    goldenMatches,
  })
}

for (let leftIndex = 0; leftIndex < pages.length; leftIndex += 1) {
  for (let rightIndex = leftIndex + 1; rightIndex < pages.length; rightIndex += 1) {
    const left = pages[leftIndex]
    const right = pages[rightIndex]
    const match = [...left.shingles.keys()].find((phrase) => right.shingles.has(phrase))
    if (match) {
      addIssue('P1', 'CROSS_LOCALE_MEANINGFUL_PHRASE_OVERLAP', right.localeId, {
        comparedWith: left.localeId,
        phrase: match,
        shingleLength,
      })
    }
  }
}

if (golden.length !== 10) {
  addIssue('P0', 'GOLDEN_SAMPLE_COUNT_NOT_TEN', null, golden.length)
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-golden-regression-audit-v1',
  releaseId: releaseContract.releaseId,
  generatedAt: new Date().toISOString(),
  policy:
    'May01–May10 are read-only editorial regression references, never factual evidence or copy sources; newer evidence, privacy, media, and anti-generic rules override unsafe sample behavior.',
  shingleLength,
  shingleScope: 'Thai reader-visible fields projected by outputDocumentToStory, including ReviewDisclosure and source/media copy; bilingual values resolve as App text(value, th), shingles never bridge separate fields, and binding metadata is excluded.',
  goldenSamples: golden.map(({ filename, sha256: digest }) => ({ filename, sha256: digest })),
  auditedNormalPageCount: summaries.length,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
  summaries,
  issues,
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(
  JSON.stringify({
    reportFile,
    goldenSampleCount: golden.length,
    auditedNormalPageCount: summaries.length,
    severityCounts,
    passed: report.passed,
  }),
)
if (!report.passed) process.exitCode = 1
