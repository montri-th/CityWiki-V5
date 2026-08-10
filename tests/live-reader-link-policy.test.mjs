import assert from 'node:assert/strict'
import test from 'node:test'
import {
  applyBrowserEvidence,
  responseExpectsPdf,
  validateBrowserEvidence,
} from '../scripts/live-reader-link-policy.mjs'

const manifestSha256 = 'a'.repeat(64)
const now = Date.parse('2026-08-10T12:00:00.000Z')
const evidence = {
  schemaVersion: 'citywiki-browser-reopen-evidence-v1',
  candidateManifestSha256: manifestSha256,
  checkedAt: '2026-08-10T11:00:00.000Z',
  expiresAt: '2026-08-11T11:00:00.000Z',
  rows: [{
    url: 'https://example.com/exact-record',
    finalUrl: 'https://example.com/exact-record',
    outcome: 'opened_exact_content',
    transport: 'in_app_browser',
    pageTitle: 'Exact record title',
    contentAnchors: ['first substantive marker', 'second substantive marker'],
    allowedAutomatedIssueCodes: ['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'],
    allowedAutomatedStatuses: ['network_error', '403'],
  }],
}

test('HTML content pages with .pdf CMS slugs are not treated as PDF assets', () => {
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/example/page/sub/123/info/456/Bangkok-PORTAL.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), false)
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/bangsue/page/sub/1862/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD_Bangkok-PORTAL.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), false)
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/bangkoknoi/page/main/4797/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%AA%E0%B8%B2%E0%B8%A3-ITA/12/info/465353/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD_Bangkok-PORTAL.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), false)
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/culture/page/main/1804/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%AA%E0%B8%B2%E0%B8%A3/16/info/415614/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD_Bangkok-PORTAL.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), false)
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/bangsue/page/other/1862/Bangkok-PORTAL.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), true)
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/culture/page/main/1804/news/16/Bangkok-PORTAL.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), true)
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/public/user_files_editor/example.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), true)
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/upload/user/example/raw.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), true)
  assert.equal(responseExpectsPdf({
    url: 'https://other.example/page/main/1804/news/16/info/415614/Bangkok-PORTAL.pdf',
    contentType: 'text/html; charset=UTF-8',
  }), true)
  assert.equal(responseExpectsPdf({
    url: 'https://webportal.bangkok.go.th/culture/page/main/1804/news/16/info/415614/Bangkok-PORTAL.pdf',
    contentType: 'application/pdf',
  }), true)
  assert.equal(responseExpectsPdf({
    url: 'https://example.com/raw.pdf',
    contentType: 'application/octet-stream',
  }), true)
})

test('browser evidence is exact-manifest, exact-URL and time bound', () => {
  const rows = validateBrowserEvidence({ evidence, manifestSha256, now })
  assert.equal(rows.size, 1)
  assert.throws(
    () => validateBrowserEvidence({ evidence, manifestSha256: 'b'.repeat(64), now }),
    /does not match/u,
  )
  assert.throws(
    () => validateBrowserEvidence({ evidence, manifestSha256, now: Date.parse(evidence.expiresAt) }),
    /expired/u,
  )
  assert.throws(
    () => validateBrowserEvidence({
      evidence: { ...evidence, expiresAt: '2026-08-12T11:00:00.000Z' },
      manifestSha256,
      now,
    }),
    /24 hours/u,
  )
  assert.throws(
    () => validateBrowserEvidence({
      evidence: {
        ...evidence,
        rows: [{ ...evidence.rows[0], finalUrl: 'https://other.example/exact-record' }],
      },
      manifestSha256,
      now,
    }),
    /exact source host/u,
  )
})

test('browser evidence can recover only transport-level automated failures', () => {
  const evidenceByUrl = validateBrowserEvidence({ evidence, manifestSha256, now })
  const recovered = applyBrowserEvidence({
    url: evidence.rows[0].url,
    issueCodes: ['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'],
    automatedStatus: 403,
    evidenceByUrl,
  })
  assert.deepEqual(recovered.issueCodes, [])
  assert.equal(recovered.browserEvidenceApplied, true)

  for (const issueCode of ['GENERIC_REDIRECT', 'PDF_RESPONSE_WITHOUT_PDF_MAGIC', 'SERVER_ERROR_DISCLOSURE']) {
    const rejected = applyBrowserEvidence({
      url: evidence.rows[0].url,
      issueCodes: ['HTTP_NOT_OK', issueCode],
      automatedStatus: 403,
      evidenceByUrl,
    })
    assert.deepEqual(rejected.issueCodes, ['HTTP_NOT_OK', issueCode])
    assert.equal(rejected.browserEvidenceApplied, false)
  }

  const invalid = applyBrowserEvidence({
    url: 'not a URL',
    issueCodes: ['INVALID_URL'],
    evidenceByUrl,
  })
  assert.deepEqual(invalid.issueCodes, ['INVALID_URL'])
  assert.equal(invalid.browserEvidenceApplied, false)
})

test('browser evidence never clears 404, 410 or server errors and must pin an allowed status', () => {
  const evidenceByUrl = validateBrowserEvidence({ evidence, manifestSha256, now })
  for (const automatedStatus of [404, 410, 500, 503]) {
    const rejected = applyBrowserEvidence({
      url: evidence.rows[0].url,
      issueCodes: ['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'],
      automatedStatus,
      evidenceByUrl,
    })
    assert.deepEqual(rejected.issueCodes, ['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'])
    assert.equal(rejected.browserEvidenceApplied, false)
  }

  const unpinned = applyBrowserEvidence({
    url: evidence.rows[0].url,
    issueCodes: ['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'],
    automatedStatus: 429,
    evidenceByUrl,
  })
  assert.equal(unpinned.browserEvidenceApplied, false)

  const earlierDeadStatus = applyBrowserEvidence({
    url: evidence.rows[0].url,
    issueCodes: ['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'],
    automatedStatus: 403,
    observedAutomatedStatuses: [404, 403],
    evidenceByUrl,
  })
  assert.equal(earlierDeadStatus.browserEvidenceApplied, false)

  const earlierUnpinnedStatus = applyBrowserEvidence({
    url: evidence.rows[0].url,
    issueCodes: ['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'],
    automatedStatus: 403,
    observedAutomatedStatuses: [429, 403],
    evidenceByUrl,
  })
  assert.equal(earlierUnpinnedStatus.browserEvidenceApplied, false)

  const networkRecovered = applyBrowserEvidence({
    url: evidence.rows[0].url,
    issueCodes: ['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'],
    automatedStatus: null,
    automatedTransportFailure: true,
    evidenceByUrl,
  })
  assert.equal(networkRecovered.browserEvidenceApplied, true)

  assert.throws(
    () => validateBrowserEvidence({
      evidence: {
        ...evidence,
        rows: [{ ...evidence.rows[0], allowedAutomatedStatuses: ['404'] }],
      },
      manifestSha256,
      now,
    }),
    /allowedAutomatedStatuses/u,
  )
})
