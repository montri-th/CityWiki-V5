const browserEvidenceSchema = 'citywiki-browser-reopen-evidence-v1'
const browserRecoverableIssueCodes = new Set(['HTTP_NOT_OK', 'EMPTY_RESPONSE_BODY'])
const browserRecoverableStatusKeys = new Set(['network_error', '200', '206', '401', '403', '406', '429'])
const browserNeverRecoverableStatuses = new Set([404, 410])
const browserEvidenceMaxLifetimeMs = 24 * 60 * 60_000

export const responseExpectsPdf = ({ url, contentType }) => {
  const normalizedContentType = String(contentType || '').toLowerCase()
  if (normalizedContentType.includes('application/pdf')) return true
  let parsed = null
  try {
    parsed = new URL(url)
  } catch {}
  // Bangkok's portal has HTML record pages whose CMS route labels end in
  // `.pdf`. The content controllers are either the numeric `/page/sub/<id>/`
  // route or the fully keyed `/page/main/<id>/<section>/<slot>/info/<record>/`
  // route. Both may carry a legacy filename-looking slug. Keep `/page/main/`
  // narrow: without its numeric `/info/<record>/` key it is not known to be an
  // HTML record. Raw asset routes remain strict even when a broken server sends
  // an empty HTML response with status 200.
  const bmaSubRecord = /\/page\/sub\/\d+(?:\/|$)/u.test(parsed?.pathname || '')
  const bmaMainInfoRecord = /\/page\/main\/\d+\/[^/]+\/\d+\/info\/\d+(?:\/|$)/u.test(parsed?.pathname || '')
  const bmaHtmlRecord = Boolean(
    parsed?.hostname === 'webportal.bangkok.go.th'
    && (bmaSubRecord || bmaMainInfoRecord)
    && normalizedContentType.includes('text/html'),
  )
  if (bmaHtmlRecord) return false
  return /\.pdf(?:$|[?#])/iu.test(url)
}

const normalizedHttpsUrl = (value, label) => {
  let parsed
  try {
    parsed = new URL(value)
  } catch {
    throw new Error(`${label}: invalid URL`)
  }
  if (parsed.protocol !== 'https:') throw new Error(`${label}: HTTPS is required`)
  return parsed.href
}

const parsedDate = (value, label) => {
  const milliseconds = Date.parse(value)
  if (!Number.isFinite(milliseconds)) throw new Error(`${label}: invalid date`)
  return milliseconds
}

export const validateBrowserEvidence = ({ evidence, manifestSha256, now = Date.now() }) => {
  if (!evidence || evidence.schemaVersion !== browserEvidenceSchema) {
    throw new Error(`Browser evidence must use ${browserEvidenceSchema}`)
  }
  if (!/^[0-9a-f]{64}$/u.test(manifestSha256 || '')) {
    throw new Error('Browser evidence requires an exact candidate manifest SHA-256')
  }
  if (evidence.candidateManifestSha256 !== manifestSha256) {
    throw new Error('Browser evidence does not match the candidate manifest SHA-256')
  }
  const checkedAtMs = parsedDate(evidence.checkedAt, 'browser evidence checkedAt')
  const expiresAtMs = parsedDate(evidence.expiresAt, 'browser evidence expiresAt')
  if (expiresAtMs <= checkedAtMs) throw new Error('Browser evidence expiresAt must follow checkedAt')
  if (expiresAtMs - checkedAtMs > browserEvidenceMaxLifetimeMs) {
    throw new Error('Browser evidence lifetime must not exceed 24 hours')
  }
  if (expiresAtMs <= now) throw new Error('Browser evidence has expired')
  if (checkedAtMs > now + 5 * 60_000) throw new Error('Browser evidence checkedAt is in the future')
  if (!Array.isArray(evidence.rows) || evidence.rows.length === 0) {
    throw new Error('Browser evidence must contain at least one exact URL row')
  }

  const byUrl = new Map()
  for (const [index, row] of evidence.rows.entries()) {
    const label = `browser evidence row ${index + 1}`
    const url = normalizedHttpsUrl(row?.url, `${label} url`)
    const finalUrl = normalizedHttpsUrl(row?.finalUrl, `${label} finalUrl`)
    if (byUrl.has(url)) throw new Error(`${label}: duplicate URL`)
    if (new URL(url).hostname !== new URL(finalUrl).hostname) {
      throw new Error(`${label}: finalUrl must remain on the exact source host`)
    }
    if (row.outcome !== 'opened_exact_content') throw new Error(`${label}: unsupported outcome`)
    if (row.transport !== 'in_app_browser') throw new Error(`${label}: in-app browser transport is required`)
    if (!String(row.pageTitle || '').trim()) throw new Error(`${label}: pageTitle is required`)
    const contentAnchors = Array.isArray(row.contentAnchors)
      ? row.contentAnchors.map((anchor) => String(anchor || '').trim())
      : []
    if (
      contentAnchors.length < 2
      || contentAnchors.some((anchor) => anchor.length < 4)
      || new Set(contentAnchors).size !== contentAnchors.length
    ) {
      throw new Error(`${label}: at least two substantive content anchors are required`)
    }
    if (
      !Array.isArray(row.allowedAutomatedIssueCodes)
      || row.allowedAutomatedIssueCodes.length === 0
      || row.allowedAutomatedIssueCodes.some((code) => !browserRecoverableIssueCodes.has(code))
    ) {
      throw new Error(`${label}: only HTTP_NOT_OK/EMPTY_RESPONSE_BODY may be browser-recovered`)
    }
    const allowedAutomatedStatusKeys = Array.isArray(row.allowedAutomatedStatuses)
      ? row.allowedAutomatedStatuses.map((status) => String(status))
      : []
    if (
      allowedAutomatedStatusKeys.length === 0
      || allowedAutomatedStatusKeys.some((status) => !browserRecoverableStatusKeys.has(status))
      || new Set(allowedAutomatedStatusKeys).size !== allowedAutomatedStatusKeys.length
    ) {
      throw new Error(`${label}: allowedAutomatedStatuses must contain unique network_error/200/206/401/403/406/429 values`)
    }
    byUrl.set(url, {
      ...row,
      url,
      finalUrl,
      contentAnchors,
      allowedAutomatedIssueCodes: [...new Set(row.allowedAutomatedIssueCodes)],
      allowedAutomatedStatuses: allowedAutomatedStatusKeys,
      checkedAt: evidence.checkedAt,
      expiresAt: evidence.expiresAt,
    })
  }
  return byUrl
}

export const applyBrowserEvidence = ({
  url,
  issueCodes,
  automatedStatus,
  observedAutomatedStatuses = [],
  automatedTransportFailure = false,
  evidenceByUrl,
}) => {
  let normalizedUrl = null
  try {
    normalizedUrl = new URL(url).href
  } catch {}
  const row = evidenceByUrl?.get(normalizedUrl) || null
  const automatedIssueCodes = [...new Set(issueCodes || [])]
  const numericStatus = Number.isInteger(automatedStatus) ? automatedStatus : null
  const observedStatuses = [...new Set(observedAutomatedStatuses.filter(Number.isInteger))]
  if (numericStatus !== null && !observedStatuses.includes(numericStatus)) observedStatuses.push(numericStatus)
  const observedNeverRecoverableStatus = observedStatuses.some((status) => (
    browserNeverRecoverableStatuses.has(status) || status >= 500
  ))
  const statusKey = numericStatus === null
    ? (automatedTransportFailure ? 'network_error' : null)
    : String(numericStatus)
  const statusRecoverable = Boolean(
    statusKey
    && !observedNeverRecoverableStatus
    && !browserNeverRecoverableStatuses.has(numericStatus)
    && !(numericStatus >= 500)
    && row?.allowedAutomatedStatuses.includes(statusKey)
    && observedStatuses.every((status) => row.allowedAutomatedStatuses.includes(String(status))),
  )
  const applicable = Boolean(
    row
    && statusRecoverable
    && automatedIssueCodes.length > 0
    && automatedIssueCodes.every((code) => row.allowedAutomatedIssueCodes.includes(code)),
  )
  return {
    issueCodes: applicable ? [] : automatedIssueCodes,
    automatedIssueCodes,
    automatedStatus: numericStatus,
    observedAutomatedStatuses: observedStatuses,
    automatedTransportFailure,
    browserEvidenceApplied: applicable,
    browserEvidence: applicable ? row : null,
  }
}
