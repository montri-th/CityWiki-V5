import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'

const projectRoot = path.resolve(import.meta.dirname, '..')
const sourceText = (file) => readFile(path.join(projectRoot, file), 'utf8')

test('Pak Khlong source inputs contain only the dated Valentine replacement', async () => {
  const [research, projections, remediation] = await Promise.all([
    sourceText('scripts/build-wave-a-core-research.mjs'),
    sourceText('scripts/build-wave-a-core-projections.mjs'),
    sourceText('scripts/wave-a-core-remediation.mjs'),
  ])
  const inputs = [research, projections, remediation].join('\n')

  assert.doesNotMatch(inputs, /pak-src-dit-mothersday-2024|256708091608134027284|Mother(?:'|’)?s Day|วันแม่/iu)
  assert.match(research, /id: 'pak-src-dit-valentine-2026'.*publishedDate: '2026-02-14'/u)
  assert.match(projections, /รายงานวาเลนไทน์ปี 2024 และ 2026.*ราคาปัจจุบัน/u)
  assert.match(projections, /sourceIds: \['pak-src-dit-valentine-2026', 'pak-src-thaipbs-valentine-2024', 'pak-src-thaitabloid-valentine-2026'/u)
  assert.match(projections, /candidateId: 'pak-cand-yodpiman-market'[\s\S]*?sourceIds: \['pak-src-bma-district'\]/u)
})

test('Siam source input binds the chronology to one owner page', async () => {
  const [content, audit, readerContract] = await Promise.all([
    sourceText('scripts/wave-a-companion-content.mjs'),
    sourceText('scripts/audit-wave-a-companion-remediation.mjs'),
    sourceText('tests/a-companion-reader-contract.test.mjs'),
  ])

  assert.match(content, /The owner page dates Siam Center/u)
  assert.doesNotMatch(content, /Owner pages date Siam Center/u)
  assert.match(content, /sourceId: 'si-src-siam-piwat-milestones'/u)
  assert.match(content, /canonicalUrl: 'https:\/\/www\.siampiwat\.com\/EN\/group-milestone\.php'/u)
  assert.doesNotMatch(content, /https:\/\/(?:www\.)?siamcenter\.co\.th\/about-us|https:\/\/(?:www\.)?siamdiscovery\.co\.th\/about-us/u)
  for (const [localeId, count] of [
    ['1d671f78-108c-4bcb-9da8-a29a3117e931', 3],
    ['547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3', 16],
    ['8d8ed740-cd31-4b6a-859f-096f1f3d0b0e', 12],
    ['acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9', 12],
    ['e3f25f1e-35ab-4225-9cef-785b12612c98', 10],
  ]) {
    assert.match(audit, new RegExp(`\\['${localeId}', ${count}\\]`, 'u'))
  }
  assert.match(audit, /sourceCards\.length === expectedSourceCardCount/u)
  assert.match(audit, /expectedUniqueLocalizedNoteCount = expectedSourceCardCount \* 2/u)
  assert.match(audit, /SIAM_OWNER_MILESTONE_SOURCE_CARD/u)
  assert.doesNotMatch(audit, /sourceCards\.length === 54|expectedUniqueLocalizedNotes: 108/u)
  assert.match(readerContract, /assert\.equal\(readerSourceCardCount, 53\)/u)
  assert.match(readerContract, /assert\.equal\(readerSourceNotes\.size, 106\)/u)
})

test('Wat Bang Kradi reader fit keeps the city inventory identity-only', async () => {
  const [localization, builder, { waveB3Specs }] = await Promise.all([
    sourceText('scripts/wave-b3-english-localizations.mjs'),
    sourceText('scripts/build-wave-b3-dossiers.mjs'),
    import('../scripts/wave-b3-specs.mjs'),
  ])
  const watBlock = localization.match(/  'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015': \{[\s\S]*?\n  \},\n\}\n\nconst unique/u)?.[0] || ''
  const goodFor = localization.match(/goodFor: 'Readers comfortable with several historical accounts[^']+'/u)?.[0] || ''
  const watSpec = waveB3Specs.find((row) => row.slug === 'wat-bang-kradi')
  const originQuestion = watSpec?.candidates.find(
    (row) => row.id === 'wat-cand-origin-question',
  )
  const culturalCentre = watSpec?.candidates.find(
    (row) => row.id === 'wat-cand-cultural-centre',
  )

  assert.doesNotMatch(localization, /institution-confirmed access/iu)
  assert.match(goodFor, /cultural centre as a named item in a dated city inventory—not as an access promise/u)
  assert.doesNotMatch(goodFor, /\b(?:evidence|confirmed|verified)\b/iu)
  assert.notEqual(watBlock, '')
  assert.doesNotMatch(watBlock, /\b(?:verified|confirmed|unverified|evidence)\b/iu)
  assert.equal(watSpec?.candidates.filter((row) => row.selected).length, 4)
  assert.equal(culturalCentre?.selected, false)
  assert.equal(culturalCentre?.experiencePrimitive, false)
  assert.equal(originQuestion?.selected, false)
  assert.equal(originQuestion?.experiencePrimitive, true)
  assert.match(originQuestion?.visitorUse || '', /not a physical stop/u)
  assert.equal(
    watSpec?.candidates.filter((row) => row.selected || row.experiencePrimitive === true).length,
    5,
  )
  assert.match(builder, /experienceInventory: experiencePrimitives\.map/u)
  assert.match(builder, /planningPrimitiveCount: experiencePrimitives\.length/u)
})

test('Ari food chapter carries the exact union of its two claims sources', async () => {
  const specs = await sourceText('scripts/wave-c8-specs.mjs')
  const foodChapter = specs.match(/\{ chapterId: 'ari-scene-food'.*?\},/u)?.[0] || ''

  assert.match(foodChapter, /claimIds: \['ari-claim-laylao', 'ari-claim-synthesis'\]/u)
  assert.match(
    foodChapter,
    /sourceIds: \['ari-src-laylao-line', 'ari-src-bma-study', 'ari-src-timeout-amazon', 'ari-src-thaipublica-release', 'ari-src-bts-map'\]/u,
  )
})
