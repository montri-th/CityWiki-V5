import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  outputDocumentToStory,
  readerLayoutForStory,
} from '../src/reader-data.js'
import { normalizeReleaseLocale } from '../src/prototype-release.js'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const workingRoot = path.join(projectRoot, 'working', releaseId)
const localeIds = [
  'e8e26c3f-03ff-451a-a987-64d3752ff9a0',
  '05a6ee3f-b59d-41f4-865f-261122e86a2d',
  '78d0cc92-a03b-471e-8dd8-84039ee31f2a',
  'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015',
]

const stringsIn = (value) => {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(stringsIn)
  if (value && typeof value === 'object') return Object.values(value).flatMap(stringsIn)
  return []
}

const unique = (values) => [...new Set(values.filter(Boolean))]

async function workingLocale(localeId) {
  return JSON.parse(await readFile(path.join(workingRoot, 'locales', `${localeId}.json`), 'utf8'))
}

test('Wave B3 reader copy closes the exact independent prose failures', async () => {
  for (const localeId of localeIds) {
    const document = await workingLocale(localeId)
    const entry = {
      localeId,
      slug: document.locale.slug,
      rank: document.locale.rank,
      rendererVariant: document.status.rendererVariant,
    }
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry, language })
      assert.deepEqual(readerLayoutForStory(story), {
        scopeBeforeQuickAnswer: true,
        boundaryAfterContent: true,
      })
      assert.ok(story.review.scopeNote)
      assert.equal(story.routeGuide.options.length, 0)
      assert.equal(story.trip.steps[language].length, 0)
      assert.equal(story.trip.friction, null)
      assert.equal(story.meta.recommendedDuration, null)
      assert.equal(story.hero, null)
    }

    const thaiPublic = stringsIn({
      modules: document.body.supportedModules,
      limitations: document.body.limitationsTh,
      claimMap: document.evidence.claimSourceMap,
      quality: document.quality,
    }).join('\n')
    const englishPublic = stringsIn(document.body.localizedContent.en).join('\n')
    assert.doesNotMatch(thaiPublic, /ยืนยัน|(?:ชุดหลักฐานนี้|หลักฐานชุดนี้)/u)
    assert.doesNotMatch(englishPublic, /\b(?:un)?confirmed\b|\bverified\b/iu)
    assert.doesNotMatch(`${thaiPublic}\n${englishPublic}`, /แต่งบรรยากาศ|ภาษาที่ซื่อตรงกว่าคือ|without inventing atmosphere|the honest language names/iu)
    if (document.locale.slug === 'silom') {
      assert.doesNotMatch(`${thaiPublic}\n${englishPublic}`, /เร่งรีบ|hurried/iu)
      assert.match(document.body.supportedModules.story.pullLine, /ตลาด.*เทวสถาน.*หอสมุด/u)
      assert.doesNotMatch(document.body.supportedModules.story.pullLine, /หลักฐาน|แหล่ง/u)
      assert.match(document.body.localizedContent.en.supportedModules.story.pullLine, /market.*temple.*library/iu)
      assert.doesNotMatch(document.body.localizedContent.en.supportedModules.story.pullLine, /\b(?:source|evidence)\b/iu)
    }

    assert.ok(document.evidence.sources.length > 0)
    for (const source of document.evidence.sources) {
      assert.ok(source.supports.th.trim())
      assert.ok(source.supports.en.trim())
      assert.doesNotMatch(source.supports.en, /[ก-๙]/u)
    }
  }
})

test('Wave B3 null duration never leaves an orphan reader-evidence binding shell', async () => {
  for (const localeId of localeIds) {
    const document = await workingLocale(localeId)
    const modulesByLanguage = [
      ['th', document.body.supportedModules],
      ['en', document.body.localizedContent.en.supportedModules],
    ]

    for (const [language, modules] of modulesByLanguage) {
      assert.equal(modules.decision.recommendedDuration, null, `${document.locale.slug}/${language}: duration remains withheld`)
      for (const bindingMap of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
        assert.equal(
          Object.hasOwn(modules.decision[bindingMap], 'recommendedDuration'),
          false,
          `${document.locale.slug}/${language}: null duration must not have ${bindingMap}`,
        )
      }
    }
  }
})

test('Wave B3 projects explicit canonical citations for all 24 opening paragraphs', async () => {
  let projectedParagraphCount = 0
  for (const localeId of localeIds) {
    const document = await workingLocale(localeId)
    const entry = {
      localeId,
      slug: document.locale.slug,
      rank: document.locale.rank,
      rendererVariant: document.status.rendererVariant,
    }
    const sourceById = new Map(document.evidence.sources.map((source) => [source.id, source]))
    const sourceIdsByClaimId = new Map(
      document.evidence.claimSourceMap.map((claim) => [claim.claimId, claim.sourceIds]),
    )

    for (const language of ['th', 'en']) {
      const rawParagraphs = language === 'th'
        ? document.body.supportedModules.story.paragraphs
        : document.body.localizedContent.en.supportedModules.story.paragraphs
      const story = outputDocumentToStory({ document, entry, language })
      const projectedParagraphs = story.opening.paragraphs[language]
      assert.equal(rawParagraphs.length, 3, `${document.locale.slug} ${language} raw paragraph count`)
      assert.equal(projectedParagraphs.length, rawParagraphs.length, `${document.locale.slug} ${language} projection count`)

      rawParagraphs.forEach((rawParagraph, index) => {
        const projected = projectedParagraphs[index]
        assert.equal(typeof rawParagraph, 'object', `${document.locale.slug} ${language} paragraph ${index} must be explicitly bound`)
        assert.ok(rawParagraph.text.trim(), `${document.locale.slug} ${language} paragraph ${index} text`)
        assert.ok(rawParagraph.claimIds.length > 0, `${document.locale.slug} ${language} paragraph ${index} claimIds`)
        const expectedSourceIds = unique(
          rawParagraph.claimIds.flatMap((claimId) => sourceIdsByClaimId.get(claimId) || []),
        )
        assert.ok(expectedSourceIds.length > 0, `${document.locale.slug} ${language} paragraph ${index} canonical source union`)
        assert.deepEqual([...rawParagraph.sourceIds].sort(), [...expectedSourceIds].sort())
        assert.deepEqual([...projected.claimIds].sort(), [...rawParagraph.claimIds].sort())
        assert.deepEqual([...projected.sourceIds].sort(), [...expectedSourceIds].sort())
        assert.equal(projected.sourceRefs.length, expectedSourceIds.length)
        for (const sourceRef of projected.sourceRefs) {
          assert.ok(sourceById.has(sourceRef.id), `${document.locale.slug} ${language} paragraph ${index} source ${sourceRef.id}`)
          assert.match(sourceRef.url, /^https:\/\//u)
        }
        projectedParagraphCount += 1
      })
    }
  }
  assert.equal(projectedParagraphCount, 24)
})

test('Wave B3 first-screen layout is explicit opt-in and old releases keep their prior layout', async () => {
  const manifest = JSON.parse(await readFile(path.join(projectRoot, 'public/data/release-manifest.json'), 'utf8'))
  const entry = manifest.locales.find((row) => row.rendererVariant === 'source_limited' && !localeIds.includes(row.localeId))
  assert.ok(entry, 'expected at least one non-B3 source-limited locale for the compatibility check')
  const area = normalizeReleaseLocale(entry, manifest.releaseId)
  const document = JSON.parse(await readFile(path.join(projectRoot, 'public/data/releases', manifest.releaseId, entry.contentPath), 'utf8'))
  const story = outputDocumentToStory({ document, entry: area, language: 'th' })
  assert.deepEqual(readerLayoutForStory(story), {
    scopeBeforeQuickAnswer: false,
    boundaryAfterContent: true,
  })

  const appSource = await readFile(path.join(projectRoot, 'src/App.jsx'), 'utf8')
  assert.match(appSource, /showScope=\{readerLayout\.scopeBeforeQuickAnswer\}/u)
  assert.match(appSource, /scopePresentedEarly=\{readerLayout\.scopeBeforeQuickAnswer\}/u)
  assert.doesNotMatch(appSource, /readerLayout\.boundaryAfterQuickAnswer/u)
  const evidenceBody = appSource.indexOf('<EvidenceOnlyBody')
  const evidenceBoundary = appSource.indexOf('{localeBoundary}', evidenceBody)
  const storyBody = appSource.indexOf('<StoryBody')
  const storyBoundary = appSource.indexOf('{localeBoundary}', storyBody)
  assert.ok(evidenceBody >= 0 && evidenceBoundary > evidenceBody)
  assert.ok(storyBody >= 0 && storyBoundary > storyBody)
})
