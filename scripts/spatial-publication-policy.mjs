const positiveContainmentPatterns = [
  /จุด(?:แวะ|หมาย|ทั้งหมด|ทั้ง\s*\d+)?[^.!?\n]{0,120}(?:อยู่ใน|อยู่ภายใน)\s*(?:พื้นที่|ขอบเขต)อ้างอิง/iu,
  /(?:ทุก|ทั้งหมด)\s*\d*\s*จุด[^.!?\n]{0,120}(?:อยู่ใน|อยู่ภายใน)/iu,
  /(?:all|each|every)\s+(?:route\s+)?(?:stop|anchor|point)s?[^.!?\n]{0,120}\b(?:inside|within|contained by)\b[^.!?\n]{0,80}\b(?:reference|story)\s+(?:boundary|area|shape|line)\b/iu,
  /\b(?:inside|within)\s+the\s+(?:reference|story)\s+(?:boundary|area|shape|line)\s+at\s+point\s+level\b/iu,
]

export function publicContainmentPolicyIssue(geometryOperationalStatus, body) {
  if (geometryOperationalStatus !== 'REGENERATE_REQUIRED') return null
  const readerText = JSON.stringify(body || {})
  const matchedPattern = positiveContainmentPatterns.find((pattern) => pattern.test(readerText))
  return matchedPattern
    ? {
        severity: 'P1',
        code: 'REGENERATE_REQUIRED_PUBLIC_CONTAINMENT_ASSERTION',
        detail: 'A geometry registry record requiring regeneration cannot support positive public point-containment wording.',
      }
    : null
}
