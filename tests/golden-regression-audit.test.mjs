import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const auditScript = path.join(projectRoot, 'scripts', 'audit-golden-regression.mjs')

const repeatedMetadata = 'editorial_synthesis_from_bound_claims'
const makePage = ({
  localeId,
  slug,
  paragraph,
  respectNote,
  scopeNote = null,
  limitations = [],
  sourceNote = null,
  heroAlt = null,
}) => ({
  schemaVersion: 'citywiki-adaptive-public-locale-v2',
  releaseId: 'golden-regression-fixture',
  generatedAt: '2026-08-10',
  locale: {
    rank: 1,
    slug,
    name: { th: slug, en: slug },
    localeId,
    availableLanguages: ['th'],
  },
  status: {
    outputType: 'source_limited_planning_draft',
    rendererVariant: 'source_limited',
    activationStatus: 'not_active',
  },
  body: {
    kind: 'source_limited_planning_draft',
    limitationsTh: limitations,
    supportedModules: {
      scopeNote,
      identity: {
        quickAnswer: `คำตอบเฉพาะสำหรับ ${slug}`,
        thesis: `ใจความเฉพาะสำหรับ ${slug}`,
        claimIds: Array(20).fill(repeatedMetadata),
        evidenceStatus: repeatedMetadata,
      },
      decision: {
        goodFor: `เหมาะกับผู้อ่าน ${slug}`,
        lessIdealFor: `ไม่เหมาะกับผู้อ่านที่ต้องการคำตอบอีกแบบใน ${slug}`,
        mainFriction: `ข้อจำกัดเฉพาะของ ${slug}`,
        recommendedDuration: null,
        evidenceStatus: repeatedMetadata,
      },
      story: {
        title: `เรื่องเฉพาะ ${slug}`,
        paragraphs: [paragraph],
        chapters: [],
        honestNote: null,
        aftertaste: `จังหวะส่งท้ายเฉพาะ ${slug}`,
        claimIds: Array(20).fill(repeatedMetadata),
      },
      routeDraft: { routeWithheld: true, stops: [] },
      comfortRespectDraft: {
        items: [{
          respectId: `${localeId}-respect-1`,
          title: `มารยาทเฉพาะ ${slug}`,
          note: respectNote,
          claimIds: Array(20).fill(repeatedMetadata),
          sourceIds: Array(20).fill(repeatedMetadata),
          guidanceStatus: repeatedMetadata,
        }],
      },
      noticingDraft: { items: [] },
      faqDrafts: [1, 2, 3, 4].map((index) => ({
        question: `คำถาม ${index} ของ ${slug}`,
        answer: `คำตอบ ${index} ของ ${slug}`,
      })),
    },
  },
  evidence: {
    sources: sourceNote ? [{
      id: `${localeId}-source`,
      title: `แหล่งเฉพาะ ${slug}`,
      publisher: 'Fixture publisher',
      url: `https://example.com/${slug}`,
      sourceType: 'official__reader_card',
      supports: sourceNote,
    }] : [],
    claimSourceMap: [],
    sourceCount: sourceNote ? 1 : 0,
  },
  ...(heroAlt ? {
    media: {
      hero: {
        url: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Fixture.jpg',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fixture.jpg',
        credit: 'Fixture author',
        usageRightsStatus: 'confirmed_reusable',
        alt: heroAlt,
      },
    },
  } : {}),
})

const writeFixtureRelease = async ({ pages }) => {
  const releaseRoot = await mkdtemp(path.join(os.tmpdir(), 'citywiki-golden-regression-'))
  await mkdir(path.join(releaseRoot, 'locales'), { recursive: true })
  await mkdir(path.join(releaseRoot, 'research'), { recursive: true })
  await writeFile(path.join(releaseRoot, 'release-contract.json'), `${JSON.stringify({
    releaseId: 'golden-regression-fixture',
    readerReadyContract: {
      smallTrueThingsMin: 1,
      nonTransferableSentencesMin: 1,
    },
  })}\n`)
  for (const page of pages) {
    const localeId = page.locale.localeId
    await writeFile(path.join(releaseRoot, 'locales', `${localeId}.json`), `${JSON.stringify(page)}\n`)
    await mkdir(path.join(releaseRoot, 'research', localeId), { recursive: true })
    await writeFile(path.join(releaseRoot, 'research', localeId, 'prewriting.json'), `${JSON.stringify({
      smallTrueThings: [{ text: `รายละเอียดเฉพาะ ${page.locale.slug}` }],
      nonTransferableSentences: [{ text: `ประโยคเฉพาะ ${page.locale.slug}` }],
    })}\n`)
    await writeFile(path.join(releaseRoot, 'research', localeId, 'source-ledger.json'), '{"sources":[]}\n')
  }
  return releaseRoot
}

const runAudit = async (releaseRoot) => {
  const outputFile = path.join(releaseRoot, 'golden.json')
  const result = spawnSync(process.execPath, [
    auditScript,
    `--release=${releaseRoot}`,
    `--output=${outputFile}`,
  ], { cwd: projectRoot, encoding: 'utf8' })
  return {
    result,
    report: JSON.parse(await readFile(outputFile, 'utf8')),
  }
}

test('golden audit accepts intentionally withheld routes and ignores binding metadata', async () => {
  const pages = [
    makePage({
      localeId: 'fixture-a',
      slug: 'fixture-a',
      paragraph: 'ต้นไม้หน้าบ้านหลังแรกช่วยอธิบายจังหวะของพื้นที่นี้โดยไม่ยืมถ้อยคำจากที่อื่น',
      respectNote: 'เว้นทางให้คนทำงานหน้าอาคารหลังแรก และอ่านป้ายของสถานที่นี้ก่อนเข้าใกล้',
    }),
    makePage({
      localeId: 'fixture-b',
      slug: 'fixture-b',
      paragraph: 'แนวรั้วหน้าอาคารหลังที่สองช่วยกำหนดระยะของเรื่องนี้โดยไม่สร้างเส้นทางขึ้นเอง',
      respectNote: 'รักษาระยะจากพิธีหน้าอาคารหลังที่สอง และให้ผู้ดูแลกำหนดพื้นที่ที่เข้าได้',
    }),
  ]
  const releaseRoot = await writeFixtureRelease({ pages })
  try {
    const { result, report } = await runAudit(releaseRoot)
    assert.equal(result.status, 0, result.stderr || result.stdout)
    assert.deepEqual(report.severityCounts, { P0: 0, P1: 0, P2: 0 })
    assert.equal(report.summaries.every((row) => row.routeWithheld === true), true)
    assert.equal(report.summaries.every((row) => (
      row.decisionChecks.routeArrival
      && row.decisionChecks.routeTiming
      && row.decisionChecks.routeFriction
    )), true)
  } finally {
    await rm(releaseRoot, { recursive: true, force: true })
  }
})

test('golden audit still rejects a real fourteen-word reader-visible duplicate', async () => {
  const duplicatedCopy = 'ที่นี่ให้คนในพื้นที่กำหนดจังหวะ ก่อนมองประตู ทางเดิน พื้นต่างระดับ ป้าย พิธี ผู้ดูแล และทางกลับด้วยความเคารพทุกครั้ง'
  const pages = [
    makePage({ localeId: 'fixture-c', slug: 'fixture-c', paragraph: duplicatedCopy, respectNote: 'ข้อความสั้นเฉพาะซี' }),
    makePage({ localeId: 'fixture-d', slug: 'fixture-d', paragraph: duplicatedCopy, respectNote: 'ข้อความสั้นเฉพาะดี' }),
  ]
  const releaseRoot = await writeFixtureRelease({ pages })
  try {
    const { result, report } = await runAudit(releaseRoot)
    assert.equal(result.status, 1)
    assert.equal(report.severityCounts.P0, 0)
    assert.equal(report.severityCounts.P1, 1)
    assert.equal(report.issues[0].code, 'CROSS_LOCALE_MEANINGFUL_PHRASE_OVERLAP')
    assert.equal(report.issues[0].detail.shingleLength, 14)
  } finally {
    await rm(releaseRoot, { recursive: true, force: true })
  }
})

test('golden audit resolves bilingual source and hero copy to Thai without scanning hidden English', async () => {
  const hiddenEnglishDuplicate = 'This English sentence is intentionally hidden from the Thai reader and must never enter Thai duplicate analysis across locale pages.'
  const pages = [
    makePage({
      localeId: 'fixture-e',
      slug: 'fixture-e',
      paragraph: 'ข้อความเปิดเฉพาะอีช่วยให้ผู้อ่านเห็นความต่างของสถานที่โดยไม่ยืมถ้อยคำของหน้าอื่น',
      respectNote: 'มารยาทเฉพาะอี',
      sourceNote: { th: 'แหล่งนี้บอกข้อมูลเฉพาะหน้าที่อี', en: hiddenEnglishDuplicate },
      heroAlt: { th: 'ภาพเฉพาะพื้นที่อี', en: hiddenEnglishDuplicate },
    }),
    makePage({
      localeId: 'fixture-f',
      slug: 'fixture-f',
      paragraph: 'ข้อความเปิดเฉพาะเอฟช่วยให้ผู้อ่านตรวจขอบของเรื่องโดยไม่ยืมถ้อยคำของหน้าอื่น',
      respectNote: 'มารยาทเฉพาะเอฟ',
      sourceNote: { th: 'แหล่งนี้บอกข้อมูลเฉพาะหน้าที่เอฟ', en: hiddenEnglishDuplicate },
      heroAlt: { th: 'ภาพเฉพาะพื้นที่เอฟ', en: hiddenEnglishDuplicate },
    }),
  ]
  const releaseRoot = await writeFixtureRelease({ pages })
  try {
    const { result, report } = await runAudit(releaseRoot)
    assert.equal(result.status, 0, result.stderr || result.stdout)
    assert.deepEqual(report.severityCounts, { P0: 0, P1: 0, P2: 0 })
  } finally {
    await rm(releaseRoot, { recursive: true, force: true })
  }
})

test('golden audit includes reader-visible ReviewDisclosure limitations', async () => {
  const duplicatedLimitation = 'ก่อนออกเดินทางต้องตรวจประตู จุดข้าม พื้นต่างระดับ เวลา ผู้ดูแล กติกา ทางกลับ และสภาพจริงของสถานที่นี้อีกครั้งเสมอ'
  const pages = [
    makePage({ localeId: 'fixture-g', slug: 'fixture-g', paragraph: 'เรื่องเฉพาะจี', respectNote: 'มารยาทเฉพาะจี', limitations: [duplicatedLimitation] }),
    makePage({ localeId: 'fixture-h', slug: 'fixture-h', paragraph: 'เรื่องเฉพาะเอช', respectNote: 'มารยาทเฉพาะเอช', limitations: [duplicatedLimitation] }),
  ]
  const releaseRoot = await writeFixtureRelease({ pages })
  try {
    const { result, report } = await runAudit(releaseRoot)
    assert.equal(result.status, 1)
    assert.equal(report.severityCounts.P0, 0)
    assert.equal(report.severityCounts.P1, 1)
    assert.equal(report.issues[0].code, 'CROSS_LOCALE_MEANINGFUL_PHRASE_OVERLAP')
  } finally {
    await rm(releaseRoot, { recursive: true, force: true })
  }
})
