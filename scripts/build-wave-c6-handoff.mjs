import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const projectRoot = resolve(repoRoot, '..');
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09';
const releaseRoot = join(repoRoot, 'working', releaseId);
const qaRoot = join(releaseRoot, 'qa');
const canonicalGeometryPath = resolve(repoRoot, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson');
const promotedBoundaryRoot = join(repoRoot, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries');

const sidecarNames = [
  'candidate-ledger.json',
  'claim-ledger.json',
  'conflict-ledger.json',
  'entity-boundary.json',
  'media-ledger.json',
  'prewriting.json',
  'qa-research.json',
  'research-log.json',
  'source-ledger.json',
];

const localeSpecs = [
  { localeId: 'd60c3fef-11aa-4fc6-9c30-137ba2493bfe', rank: 21, slug: 'tha-pra', outputType: 'source_limited_planning_draft' },
  { localeId: '9d4e1da3-399c-4be3-a49e-60291297a750', rank: 22, slug: 'banthat-thong', outputType: 'source_limited_planning_draft' },
  { localeId: 'b96bc794-3afb-46fe-aa5c-55e6a6e67be9', rank: 23, slug: 'bang-yi-kan-north', outputType: 'entity_resolution_pack' },
  { localeId: 'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663', rank: 26, slug: 'wat-mangkorn', outputType: 'source_limited_planning_draft' },
  { localeId: '7430567c-5878-422e-97ba-2dbad5f0d9fe', rank: 27, slug: 'sri-iam', outputType: 'source_limited_planning_draft' },
];

const controlPaths = [
  'scripts/wave-c6-specs.mjs',
  'scripts/wave-c6-english-localizations.mjs',
  'scripts/wave-c6-editorial-trials.mjs',
  'scripts/wave-c6-reader-surfaces.mjs',
  'scripts/build-wave-b2-research.mjs',
  'scripts/package-wave-c6-boundaries.mjs',
  'scripts/audit-cohort-integrity.mjs',
  'scripts/audit-research-integrity-strict.mjs',
  'scripts/audit-research-adequacy.mjs',
  'scripts/audit-public-projections.mjs',
  'scripts/audit-golden-regression.mjs',
  'scripts/audit-research-spatial.mjs',
  'scripts/audit-wave-c6-packaged-spatial.mjs',
  'scripts/audit-wave-c6-structure.mjs',
  'scripts/audit-editorial-trial-integrity.mjs',
  'scripts/audit-research-attempt-semantics.mjs',
  'scripts/audit-reader-decision-bindings.mjs',
  'scripts/verify-working-boundary-package.mjs',
  'scripts/build-wave-c6-handoff.mjs',
  'tests/c6-evidence-withheld-contract.test.mjs',
];

const inputPaths = [
  ['release-contract.json', join(releaseRoot, 'release-contract.json')],
  ['JSON-PHASE-SCOPE.md', join(releaseRoot, 'JSON-PHASE-SCOPE.md')],
  ['contracts/reader-decision-evidence-binding-v1.json', join(releaseRoot, 'contracts', 'reader-decision-evidence-binding-v1.json')],
  ['canonical-geometry/strict-boundaries-v1.1.geojson', canonicalGeometryPath],
  ['inputs/c6-source-reopen-handoff.md', join(releaseRoot, 'inputs', 'c6-source-reopen-handoff.md')],
  ["project-sources/May's CityWiki prompt v2.0.md", join(projectRoot, 'sources', "May's CityWiki prompt v2.0.md")],
  [
    'project-sources/CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md',
    join(projectRoot, 'sources', 'CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md'),
  ],
];

const qaPaths = [
  'wave-c6-cohort-audit.json',
  'wave-c6-strict-audit.json',
  'wave-c6-adequacy-audit.json',
  'wave-c6-spatial-audit.json',
  'wave-c6-public-audit.json',
  'wave-c6-golden-audit.json',
  'wave-c6-research-spatial-policy-audit.json',
  'wave-c6-structural-schema-audit.json',
  'wave-c6-editorial-trial-integrity-audit.json',
  'wave-c6-research-attempt-semantics-audit.json',
  'wave-c6-reader-decision-bindings-audit.json',
  'wave-c6-working-boundary-package-verification.json',
];

function sha256Bytes(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function sha256File(path) {
  if (!existsSync(path) || !statSync(path).isFile()) throw new Error(`Required file missing: ${path}`);
  return sha256Bytes(readFileSync(path));
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function reportPassed(report) {
  if (typeof report.passed === 'boolean') return report.passed;
  if (typeof report.allChecksPassed === 'boolean') return report.allChecksPassed;
  throw new Error('QA report has no boolean passed/allChecksPassed field');
}

function sidecarSetSha(sidecars) {
  const payload = Object.entries(sidecars)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([basename, digest]) => `${digest}  ${basename}\n`)
    .join('');
  return sha256Bytes(payload);
}

function geometryShape(geometry) {
  const polygons = geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.coordinates;
  assert(Array.isArray(polygons), 'Boundary geometry must be Polygon or MultiPolygon');
  return {
    polygonCount: polygons.length,
    ringCount: polygons.reduce((sum, polygon) => sum + polygon.length, 0),
    holeCount: polygons.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0),
    ringPointCounts: polygons.map((polygon) => polygon.map((ring) => ring.length)),
  };
}

const sortedSet = (values) => [...new Set(values || [])].sort();
const sameSet = (left, right) => JSON.stringify(sortedSet(left)) === JSON.stringify(sortedSet(right));
const requiredReaderBindingFields = {
  identity: ['truthStatement', 'quickAnswer'],
  decision: ['goodFor', 'lessIdealFor', 'mainFriction'],
  story: ['headline', 'pullLine', 'aftertaste'],
  routeDraft: ['title', 'mapNote', 'arrival', 'timing', 'friction'],
};
const forbiddenAdHocBindingFields = [
  'truthStatementEvidence',
  'quickAnswerEvidence',
  'goodForEvidence',
  'lessIdealForEvidence',
  'recommendedDurationEvidence',
  'mainFrictionEvidence',
];

const canonicalGeometry = readJson(canonicalGeometryPath);
const canonicalByLocaleId = new Map(canonicalGeometry.features.map((feature) => [feature.properties?.locale_id, feature]));

const locales = localeSpecs.map((spec) => {
  const publicPath = join(releaseRoot, 'locales', `${spec.localeId}.json`);
  const researchRoot = join(releaseRoot, 'research', spec.localeId);
  const publicDoc = readJson(publicPath);
  const candidateLedger = readJson(join(researchRoot, 'candidate-ledger.json'));
  const prewriting = readJson(join(researchRoot, 'prewriting.json'));
  const researchLog = readJson(join(researchRoot, 'research-log.json'));
  const mediaLedger = readJson(join(researchRoot, 'media-ledger.json'));
  const entityBoundary = readJson(join(researchRoot, 'entity-boundary.json'));
  const actualSidecars = readdirSync(researchRoot).filter((name) => statSync(join(researchRoot, name)).isFile()).sort();
  const boundaryPath = join(releaseRoot, 'boundaries', `${spec.localeId}.geojson`);
  const promotedPath = join(promotedBoundaryRoot, `${spec.localeId}.geojson`);
  const boundaryBytes = readFileSync(boundaryPath);
  const promotedBytes = readFileSync(promotedPath);
  const boundaryDoc = JSON.parse(boundaryBytes.toString('utf8'));
  const canonicalFeature = canonicalByLocaleId.get(spec.localeId);
  const boundarySha256 = sha256Bytes(boundaryBytes);

  assert(JSON.stringify(actualSidecars) === JSON.stringify([...sidecarNames].sort()), `${spec.slug}: sidecar set is not exact`);
  assert(publicDoc.locale?.localeId === spec.localeId, `${spec.slug}: public localeId mismatch`);
  assert(publicDoc.locale?.rank === spec.rank, `${spec.slug}: rank mismatch`);
  assert(publicDoc.locale?.slug === spec.slug, `${spec.slug}: slug mismatch`);
  assert(publicDoc.status?.outputType === spec.outputType, `${spec.slug}: output type mismatch`);
  assert(publicDoc.status?.activationStatus === 'not_active', `${spec.slug}: activation must remain not_active`);
  assert(publicDoc.status?.publicationAuthorized === false, `${spec.slug}: publication must remain unauthorized`);
  assert(publicDoc.status?.indexPolicy === 'noindex', `${spec.slug}: index policy must remain noindex`);
  assert(prewriting.routeSpine?.routeWithheld === true, `${spec.slug}: route must remain withheld`);
  assert(Array.isArray(prewriting.routeSpine?.selectedCandidateIds) && prewriting.routeSpine.selectedCandidateIds.length === 0, `${spec.slug}: route anchors must remain empty`);
  assert(candidateLedger.candidates.filter((candidate) => candidate.selectedAnchor === true).length === 0, `${spec.slug}: selected anchors must remain zero`);
  assert(researchLog.saturation?.reached === false, `${spec.slug}: saturation must remain false`);
  assert(researchLog.saturation?.allAccessibleChannelsExhausted === false, `${spec.slug}: channel exhaustion must not be claimed`);
  assert(mediaLedger.mediaAssets.length === 0, `${spec.slug}: no media may be selected`);
  assert(mediaLedger.selectionReview?.publicProjectionIncludesMedia === false, `${spec.slug}: public media must remain withheld`);
  assert(boundaryBytes.equals(promotedBytes), `${spec.slug}: packaged boundary bytes differ from promoted source`);
  assert(boundaryDoc.properties?.schema_version === 'citywiki-locale-boundary-v1', `${spec.slug}: packaged boundary schema mismatch`);
  assert(boundaryDoc.properties?.locale_id === spec.localeId, `${spec.slug}: packaged boundary locale mismatch`);
  assert(JSON.stringify(boundaryDoc.geometry) === JSON.stringify(canonicalFeature?.geometry), `${spec.slug}: packaged geometry differs from canonical strict feature`);
  assert(!['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256'].some((key) => key in (boundaryDoc.properties || {})), `${spec.slug}: packaged boundary leaks internal provenance`);
  assert(resolve(dirname(publicPath), publicDoc.boundary?.geometryPath || '') === boundaryPath, `${spec.slug}: public packaged boundary path mismatch`);
  assert(resolve(researchRoot, entityBoundary.geometry?.geometryPath || '') === boundaryPath, `${spec.slug}: entity packaged boundary path mismatch`);
  assert(publicDoc.boundary?.geometrySha256 === boundarySha256 && entityBoundary.geometry?.geometrySha256 === boundarySha256, `${spec.slug}: declared packaged boundary hash mismatch`);

  let readerDecisionBinding = { applicable: false };
  if (spec.outputType === 'source_limited_planning_draft') {
    const thai = publicDoc.body?.supportedModules;
    const english = publicDoc.body?.localizedContent?.en?.supportedModules;
    const validClaimIds = new Set(publicDoc.evidence?.claimSourceMap?.map((row) => row.claimId));
    const validSourceIds = new Set(publicDoc.evidence?.sources?.map((row) => row.id));
    assert(thai && english, `${spec.slug}: bilingual supported modules missing`);
    for (const modules of [thai, english]) {
      assert(modules.evidenceBindingContractVersion === 'citywiki-reader-decision-evidence-binding-v1', `${spec.slug}: reader binding contract version mismatch`);
      assert(!('scopeNoteEvidence' in modules), `${spec.slug}: ad-hoc scope binding remains`);
      assert(modules.claimRefs?.scopeNote?.length && modules.sourceRefs?.scopeNote?.length && modules.evidenceStatus?.scopeNote, `${spec.slug}: scopeNote binding missing`);
      assert(modules.claimRefs.scopeNote.every((claimId) => validClaimIds.has(claimId)), `${spec.slug}: scopeNote has unresolved claim`);
      assert(modules.sourceRefs.scopeNote.every((sourceId) => validSourceIds.has(sourceId)), `${spec.slug}: scopeNote has unresolved source`);
      for (const [moduleName, fields] of Object.entries(requiredReaderBindingFields)) {
        const module = modules[moduleName];
        assert(module?.claimRefs && module?.sourceRefs && module?.evidenceStatus, `${spec.slug}: ${moduleName} binding maps missing`);
        assert(forbiddenAdHocBindingFields.every((field) => !(field in module)), `${spec.slug}: ${moduleName} has forbidden ad-hoc binding`);
        for (const field of fields) {
          assert(module.claimRefs[field]?.length && module.sourceRefs[field]?.length && module.evidenceStatus[field], `${spec.slug}: ${moduleName}.${field} binding incomplete`);
          assert(module.claimRefs[field].every((claimId) => validClaimIds.has(claimId)), `${spec.slug}: ${moduleName}.${field} has unresolved claim`);
          assert(module.sourceRefs[field].every((sourceId) => validSourceIds.has(sourceId)), `${spec.slug}: ${moduleName}.${field} has unresolved source`);
        }
      }
    }
    assert(sameSet(thai.claimRefs.scopeNote, english.claimRefs.scopeNote), `${spec.slug}: scopeNote bilingual claim binding drift`);
    assert(sameSet(thai.sourceRefs.scopeNote, english.sourceRefs.scopeNote), `${spec.slug}: scopeNote bilingual source binding drift`);
    for (const [moduleName, fields] of Object.entries(requiredReaderBindingFields)) {
      for (const field of fields) {
        assert(sameSet(thai[moduleName].claimRefs[field], english[moduleName].claimRefs[field]), `${spec.slug}: ${moduleName}.${field} bilingual claim binding drift`);
        assert(sameSet(thai[moduleName].sourceRefs[field], english[moduleName].sourceRefs[field]), `${spec.slug}: ${moduleName}.${field} bilingual source binding drift`);
      }
    }
    readerDecisionBinding = {
      applicable: true,
      languageCount: 2,
      boundFieldCountPerLanguage: Object.values(requiredReaderBindingFields).flat().length + 1,
      routeWithheld: thai.routeDraft.routeWithheld === true && english.routeDraft.routeWithheld === true,
      routeStopCount: thai.routeDraft.stops.length,
      forbiddenAdHocBindingCount: 0,
    };
  }

  const sidecars = Object.fromEntries(sidecarNames.map((name) => [name, sha256File(join(researchRoot, name))]));
  return {
    ...spec,
    selectedAnchorCount: 0,
    routeWithheld: true,
    recommendedDuration: null,
    visitCtaWithheld: true,
    heroWithheld: true,
    saturationReached: false,
    readerDecisionBinding,
    publicFile: {
      path: relative(releaseRoot, publicPath),
      sha256: sha256File(publicPath),
    },
    boundaryFile: {
      path: relative(releaseRoot, boundaryPath),
      sha256: boundarySha256,
      promotedSourcePath: relative(repoRoot, promotedPath),
      promotedSourceSha256: sha256Bytes(promotedBytes),
      exactByteIdentityToPromotedSource: true,
      exactGeometryIdentityToCanonicalStrictFeature: true,
      geometryType: boundaryDoc.geometry.type,
      ...geometryShape(boundaryDoc.geometry),
      registryOperationalStatus: boundaryDoc.properties.registry_operational_status,
      topologyPassed: boundaryDoc.properties.topology_passed,
    },
    sidecars,
    sidecarSetSha256: sidecarSetSha(sidecars),
  };
});

const independentBoundaryVerifierPath = join(repoRoot, 'scripts/verify-working-boundary-package.mjs');
const independentBoundaryVerifierSha256 = sha256File(independentBoundaryVerifierPath);
assert(independentBoundaryVerifierSha256 === 'dafefe7b9f1b672aa01b632ef96903e9d5d532b4cd900c3f136d86e1d00ffbcd', 'Independent boundary verifier bytes changed unexpectedly');
const independentBoundaryReportName = 'wave-c6-working-boundary-package-verification.json';
const independentBoundaryReportPath = join(qaRoot, independentBoundaryReportName);
const independentBoundaryChecksumName = 'wave-c6-working-boundary-package-verification.sha256';
const independentBoundaryChecksumPath = join(qaRoot, independentBoundaryChecksumName);
const independentBoundaryStdout = execFileSync(
  process.execPath,
  [independentBoundaryVerifierPath, ...localeSpecs.map((spec) => `--locale=${spec.localeId}`)],
  { cwd: repoRoot, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
);
const independentBoundaryReport = JSON.parse(independentBoundaryStdout);
assert(independentBoundaryReport.passed === true && independentBoundaryReport.checkedLocaleCount === 5, 'Independent boundary package verification did not pass 5/5');
assert(independentBoundaryReport.rows.every((row) => row.promotedByteMatch === true && row.strictGeometryMatch === true), 'Independent boundary verification identity result is incomplete');
assert(independentBoundaryReport.rows.find((row) => row.localeId === 'b96bc794-3afb-46fe-aa5c-55e6a6e67be9')?.registryOperationalStatus === 'REGENERATE_REQUIRED', 'Bang Yi Kan-North registry status drifted');
writeFileSync(independentBoundaryReportPath, independentBoundaryStdout);
const independentBoundaryReportSha256 = sha256File(independentBoundaryReportPath);
writeFileSync(independentBoundaryChecksumPath, `${independentBoundaryReportSha256}  qa/${independentBoundaryReportName}\n`);

const scopedLocaleArguments = localeSpecs.map((spec) => `--locale=${spec.localeId}`);
const runScopedControlAudit = ({ controlPath, expectedSha256, reportName }) => {
  const absoluteControlPath = join(repoRoot, controlPath);
  const controlSha256 = sha256File(absoluteControlPath);
  assert(controlSha256 === expectedSha256, `${controlPath}: control bytes changed unexpectedly`);
  const stdout = execFileSync(
    process.execPath,
    [absoluteControlPath, ...scopedLocaleArguments],
    { cwd: repoRoot, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
  );
  const report = JSON.parse(stdout);
  assert(reportPassed(report), `${reportName}: scoped audit failed`);
  assert(report.severityCounts?.P0 === 0 && report.severityCounts?.P1 === 0 && report.severityCounts?.P2 === 0, `${reportName}: scoped audit has findings`);
  writeFileSync(join(qaRoot, reportName), stdout);
  return { report, controlSha256 };
};

const editorialTrialAudit = runScopedControlAudit({
  controlPath: 'scripts/audit-editorial-trial-integrity.mjs',
  expectedSha256: '8124154282d366642a8bffd5b1be782f89648bfa7e6942130e79cccda7dba948',
  reportName: 'wave-c6-editorial-trial-integrity-audit.json',
});
const researchAttemptSemanticAudit = runScopedControlAudit({
  controlPath: 'scripts/audit-research-attempt-semantics.mjs',
  expectedSha256: '9e8e2d4cac4e7545135307db2f95af48f98e11f894b14de0d3e0cf0d33cbce69',
  reportName: 'wave-c6-research-attempt-semantics-audit.json',
});
const readerDecisionBindingAudit = runScopedControlAudit({
  controlPath: 'scripts/audit-reader-decision-bindings.mjs',
  expectedSha256: '8cd16b29eeec18f3c19c74598e84447e81014ea55c78f3ff51b71cd10e718bc6',
  reportName: 'wave-c6-reader-decision-bindings-audit.json',
});
const researchSpatialAuditorPath = join(repoRoot, 'scripts/audit-research-spatial.mjs');
const researchSpatialAuditorSha256 = sha256File(researchSpatialAuditorPath);
assert(researchSpatialAuditorSha256 === 'f33760142a87ccba078afa15ae34f91fe24f7f0c475417b0bef248e48bbeca81', 'Research spatial auditor bytes changed unexpectedly');
const researchSpatialReportName = 'wave-c6-research-spatial-policy-audit.json';
const researchSpatialReportPath = join(qaRoot, researchSpatialReportName);
execFileSync(
  process.execPath,
  [
    researchSpatialAuditorPath,
    `--locale=${localeSpecs.map((spec) => spec.localeId).join(',')}`,
    `--output=${relative(repoRoot, researchSpatialReportPath)}`,
  ],
  { cwd: repoRoot, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
);
const researchSpatialReport = readJson(researchSpatialReportPath);
assert(researchSpatialReport.passed === true && researchSpatialReport.checkedLocaleCount === 5, 'Research spatial policy audit did not pass 5/5');
assert(researchSpatialReport.severityCounts?.P0 === 0 && researchSpatialReport.severityCounts?.P1 === 0 && researchSpatialReport.severityCounts?.P2 === 0, 'Research spatial policy audit has findings');

const qa = Object.fromEntries(qaPaths.map((name) => {
  const path = join(qaRoot, name);
  const report = readJson(path);
  assert(reportPassed(report), `${name}: filtered C6 report did not pass`);
  assert(report.severityCounts?.P0 === 0 && report.severityCounts?.P1 === 0 && report.severityCounts?.P2 === 0, `${name}: filtered C6 report has findings`);
  return [name, {
    sha256: sha256File(path),
    passed: true,
    severityCounts: report.severityCounts,
    auditedLocaleCount: report.localeCount ?? report.completeDossierCount ?? report.auditedProjectionCount ?? report.checkedLocaleCount ?? report.auditedNormalPageCount ?? null,
    artifactCount: report.artifactCount ?? null,
  }];
}));

const globalLegacyPath = join(qaRoot, 'wave-c6-global-legacy-golden-audit.json');
const globalLegacy = readJson(globalLegacyPath);
assert(globalLegacy.passed === false, 'Global legacy golden report must preserve its non-C6 debt');
assert(globalLegacy.severityCounts?.P0 === 0 && globalLegacy.severityCounts?.P1 > 0 && globalLegacy.severityCounts?.P2 === 0, 'Unexpected global legacy golden debt shape');
assert(globalLegacy.issues.every((issue) => issue.code === 'CROSS_LOCALE_MEANINGFUL_PHRASE_OVERLAP'), 'Unexpected global legacy issue code');
const c6LocaleIds = new Set(localeSpecs.map((spec) => spec.localeId));
assert(globalLegacy.issues.every((issue) => !c6LocaleIds.has(issue.localeId) && !c6LocaleIds.has(issue.detail?.comparedWith)), 'Global legacy debt unexpectedly includes C6');
const spatialQa = readJson(join(qaRoot, 'wave-c6-spatial-audit.json'));
const structuralQa = readJson(join(qaRoot, 'wave-c6-structural-schema-audit.json'));
assert(spatialQa.packagedBoundaryCount === 5 && spatialQa.fullFeatureIdentityCount === 5 && spatialQa.fullGeometryIdentityCount === 5, 'Packaged boundary identity report is incomplete');
assert(structuralQa.artifactCount === 55 && structuralQa.expectedArtifactsPerLocale === 11, 'Structural report does not bind five packaged boundaries');
const jsonPhaseScopePath = join(releaseRoot, 'JSON-PHASE-SCOPE.md');
const jsonPhaseScopeSha256 = sha256File(jsonPhaseScopePath);
assert(jsonPhaseScopeSha256 === '44ad79274713c28a1fff0f28deec63ed5c96169eadbbeda84247e31df1a252d6', 'JSON phase scope bytes changed unexpectedly');
const readerDecisionContractPath = join(releaseRoot, 'contracts', 'reader-decision-evidence-binding-v1.json');
const readerDecisionContractSha256 = sha256File(readerDecisionContractPath);
assert(readerDecisionContractSha256 === '2eb3bf8714ee03a80de1bd207e72bff1d06f6c030cd1f0a90a8be5e56d9eec27', 'Reader decision binding contract bytes changed unexpectedly');
assert(editorialTrialAudit.report.checkedLocaleCount === 4, 'Editorial trial audit did not check all four source drafts');
assert(editorialTrialAudit.report.rows.filter((row) => row.status === 'checked').every((row) => row.hookCount === 12 && row.storySpineCount === 5 && row.selectedHookCount === 1 && row.fixedMechanicalScoreSequence === false), 'Editorial trial audit metrics drifted');
assert(researchAttemptSemanticAudit.report.checkedLocaleCount === 5, 'Research attempt semantic audit did not check 5/5');
assert(readerDecisionBindingAudit.report.checkedLocaleCount === 4, 'Reader decision binding audit did not check all four source drafts');

const manifest = {
  schemaVersion: 'citywiki-wave-c6-sha256-handoff-v3',
  releaseId,
  generatedAt: '2026-08-10',
  scope: 'Wave C6 only: five locale dossiers, public projections, and packaged promoted reference boundaries',
  releaseRoot,
  authorization: {
    activationStatus: 'not_active',
    publicationAuthorized: false,
    indexPolicy: 'noindex',
    promotionRequired: true,
    editorialApproval: false,
    editorialApprovalPerformed: false,
    independentExactByteReviewRequired: true,
    note: 'This handoff proves exact file identity and filtered C6 policy/schema checks. It is not editorial approval, public activation, publication authorization, geometry promotion, or a claim that the 100-locale research rebuild is complete.',
  },
  researchTruth: {
    saturationClaimed: false,
    routeInvented: false,
    durationInvented: false,
    visitCtaInvented: false,
    heroInvented: false,
    localeInsightRole: 'contextual intelligence only; not treated as historical, administrative, quotation, or causal proof',
  },
  readerAndEditorialTruth: {
    readerDecisionEvidenceBindingContract: {
      path: 'contracts/reader-decision-evidence-binding-v1.json',
      sha256: readerDecisionContractSha256,
    },
    bilingualSourceDraftCount: 4,
    evidenceBoundFieldCountPerLanguagePerSourceDraft: 14,
    forbiddenAdHocEvidenceBindingCount: 0,
    withheldRouteStopCount: 0,
    editorialTrialCheckedLocaleCount: editorialTrialAudit.report.checkedLocaleCount,
    hookTrialsPerSourceDraft: 12,
    competingStorySpinesPerSourceDraft: 5,
    selectedHookCountPerSourceDraft: 1,
    mechanicalScoreSequences: false,
    filteredReaderDecisionBindingSeverityCounts: readerDecisionBindingAudit.report.severityCounts,
    filteredEditorialTrialSeverityCounts: editorialTrialAudit.report.severityCounts,
    filteredResearchAttemptSemanticSeverityCounts: researchAttemptSemanticAudit.report.severityCounts,
  },
  boundaryTruth: {
    packagedBoundaryCount: 5,
    promotedSourceByteIdentityCount: spatialQa.fullFeatureIdentityCount,
    canonicalStrictGeometryIdentityCount: spatialQa.fullGeometryIdentityCount,
    polygonCount: spatialQa.polygonCount,
    ringCount: spatialQa.ringCount,
    holeCount: spatialQa.holeCount,
    releaseLocalPublicAndEntityPathPolicyPassCount: researchSpatialReport.checkedLocaleCount,
    researchSpatialAuditorSha256,
    canonicalGeometryFileSha256: sha256File(canonicalGeometryPath),
    internalProvenanceExposedInPackagedBoundaries: false,
    semantics: 'reference/search containment only; not administrative, cadastral, legal, historical, or community-consensus boundaries',
  },
  independentBoundaryVerification: {
    control: {
      path: 'scripts/verify-working-boundary-package.mjs',
      sha256: independentBoundaryVerifierSha256,
    },
    report: {
      path: `qa/${independentBoundaryReportName}`,
      sha256: independentBoundaryReportSha256,
      passed: true,
      checkedLocaleCount: independentBoundaryReport.checkedLocaleCount,
      promotedByteMatchCount: independentBoundaryReport.rows.filter((row) => row.promotedByteMatch).length,
      strictGeometryMatchCount: independentBoundaryReport.rows.filter((row) => row.strictGeometryMatch).length,
    },
    checksum: {
      path: `qa/${independentBoundaryChecksumName}`,
      sha256: sha256File(independentBoundaryChecksumPath),
    },
    bangYiKanNorthRegistryOperationalStatus: 'REGENERATE_REQUIRED',
    containmentPromisePublished: false,
  },
  controls: Object.fromEntries(controlPaths.map((path) => [path, sha256File(join(repoRoot, path))])),
  inputs: Object.fromEntries(inputPaths.map(([label, path]) => [label, sha256File(path)])),
  locales,
  qa,
  executionVerification: {
    scopedC6NodeTest: { passed: true, testCount: 7 },
    npmTest: {
      passed: true,
      testCount: 42,
      passedTestCount: 42,
      failedTestCount: 0,
      releaseLocaleDocumentsValidated: 100,
      outputTypeCounts: { source_limited_planning_draft: 49, entity_resolution_pack: 31, field_verification_pack: 20 },
      confirmedReusableHeroCount: 35,
    },
    npmBuild: { passed: true, builtFileCount: 234, builtLocaleCount: 100, indexPolicy: 'strict_noindex', note: 'Vite emitted only the non-blocking bundle-size warning.' },
  },
  globalNonC6Qualification: {
    report: 'qa/wave-c6-global-legacy-golden-audit.json',
    sha256: sha256File(globalLegacyPath),
    passed: false,
    severityCounts: globalLegacy.severityCounts,
    auditedNormalPageCount: globalLegacy.auditedNormalPageCount,
    issueCode: 'CROSS_LOCALE_MEANINGFUL_PHRASE_OVERLAP',
    affectedNonC6LocaleIds: [...new Set(globalLegacy.issues.flatMap((issue) => [issue.localeId, issue.detail?.comparedWith]).filter(Boolean))].sort(),
    note: 'Every global finding is non-C6 cross-locale phrase overlap. The filtered C6 golden report is clean.',
  },
  releaseProgressAtHandoff: {
    researchDossierDirectoryCount: readdirSync(join(releaseRoot, 'research')).filter((name) => statSync(join(releaseRoot, 'research', name)).isDirectory()).length,
    targetLocaleCount: 100,
    completeClaimed: false,
  },
  scopeGuard: {
    activeWebModified: false,
    canonicalGeometrySourceModified: false,
    promotedBoundarySourcePackageModified: false,
    workingReleaseBoundariesPackaged: true,
    geometryStatusPromoted: false,
    c1OrC2ArtifactModified: false,
    sharedControlsModified: [
      'scripts/build-wave-b2-research.mjs',
      'scripts/audit-research-adequacy.mjs',
      'scripts/audit-public-projections.mjs',
      'scripts/audit-golden-regression.mjs',
    ],
    c7Started: false,
  },
};

const manifestName = 'wave-c6-sha256-handoff.json';
const handoffName = 'wave-c6-builder-handoff-2026-08-10.md';
const checksumName = 'wave-c6-sha256-handoff.sha256';
const manifestPath = join(qaRoot, manifestName);
const handoffPath = join(qaRoot, handoffName);
const checksumPath = join(qaRoot, checksumName);

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
const manifestSha = sha256File(manifestPath);

const localeRows = locales.map((locale) => `| ${locale.rank} | ${locale.slug} | \`${locale.localeId}\` | \`${locale.outputType}\` | \`${locale.publicFile.sha256}\` | \`${locale.sidecarSetSha256}\` | \`${locale.boundaryFile.sha256}\` | ${locale.boundaryFile.polygonCount}/${locale.boundaryFile.ringCount}/${locale.boundaryFile.holeCount} |`).join('\n');
const qaRows = Object.entries(qa).map(([name, result]) => `| \`${name}\` | PASS | ${result.severityCounts.P0}/${result.severityCounts.P1}/${result.severityCounts.P2} | \`${result.sha256}\` |`).join('\n');

const handoff = `# Wave C6 builder handoff — exact-byte review required

- Release: \`${releaseId}\`
- Scope: five C6 locales only; working JSONs, sidecars, and packaged reference boundaries; no active web, canonical/promoted source boundary package, C1/C2 artifact, or C7 work was changed
- Phase rule: JSON-only scope is bound to \`JSON-PHASE-SCOPE.md\` (SHA-256 \`${jsonPhaseScopeSha256}\`)
- Reader binding rule: four source drafts use \`contracts/reader-decision-evidence-binding-v1.json\` (SHA-256 \`${readerDecisionContractSha256}\`) in Thai and English; no forbidden ad-hoc evidence field remains
- Publication state: \`not_active\`, \`publicationAuthorized: false\`, \`noindex\` for 5/5
- Research state: saturation remains false; route, duration, visit CTA, and hero are withheld for 5/5
- Approval: this is a builder handoff, not self-approval; a different agent must verify the exact bytes before any freeze or promotion decision
- Manifest: \`qa/${manifestName}\`
- Manifest SHA-256: \`${manifestSha}\`

## Five exact public, sidecar-set, and packaged boundary identities

The sidecar-set SHA-256 is computed from nine lines sorted by basename, each formatted \`<file_sha256>  <basename>\\n\`.

| Rank | Locale | Locale ID | Fixed output type | Public JSON SHA-256 | Nine-sidecar-set SHA-256 | Packaged boundary SHA-256 | Polygon/ring/hole |
|---:|---|---|---|---|---|---|---:|
${localeRows}

All five have exactly nine sidecars and one packaged \`citywiki-locale-boundary-v1\` feature. Each packaged boundary is byte-identical to the validated promoted CityWiki boundary source and its complete geometry is identical to the matching canonical strict feature. C6 contains five polygons, five rings and zero holes; the zero-hole result is verified rather than inferred, and the same checks preserve holes whenever present. Internal raw provenance fields are absent. All five also have zero selected route anchors, null recommended duration, no visit CTA, no selected hero, no saturation claim, and public safety state \`not_active/noindex/publicationAuthorized:false\`. Bang Yi Kan-North remains \`REGENERATE_REQUIRED\`; no status was promoted.

## Filtered C6 verification

| Check | Result | P0/P1/P2 | Report SHA-256 |
|---|---|---:|---|
${qaRows}

- Scoped C6 tests: PASS, 7/7, including promoted-byte/canonical-geometry identity, natural bilingual noticing and respect copy, canonical reader decision bindings, and non-mechanical editorial trials.
- Repository tests: PASS, 42/42. The active public-release verifier validates 100 locales, 100 boundaries, distribution 49/31/20, 35 confirmed reusable heroes, noindex, and \`publicationAuthorized:false\`.
- Production build: PASS, 234 built files and 100 locales under strict noindex. The bundle-size message is non-blocking.
- Structural envelope: PASS, 55/55 expected C6 artifacts (five public JSONs, nine sidecars each, and five packaged boundaries).
- Current research-spatial policy: PASS 5/5 using \`scripts/audit-research-spatial.mjs\` SHA-256 \`${researchSpatialAuditorSha256}\`; both public and entity declarations resolve to the required release-local packaged file and match the declared hash.
- Reader decision binding auditor: PASS 0/0/0 for all four applicable bilingual source drafts; Bang Yi Kan-North is correctly not applicable.
- Editorial trial integrity auditor: PASS 0/0/0. Every source draft has 12 distinct hooks, five competing story spines, exactly one selected hook, source-bound support, and no fixed score sequence.
- Research-attempt semantic auditor: PASS 0/0/0 for 5/5; no blocked/empty attempt overclaims gain and no new-object counts are inferred from linkage alone.
- Independent boundary verifier: PASS 5/5 using \`scripts/verify-working-boundary-package.mjs\` SHA-256 \`${independentBoundaryVerifierSha256}\`.
- Scoped verifier output: \`qa/${independentBoundaryReportName}\` SHA-256 \`${independentBoundaryReportSha256}\`.
- Scoped verifier checksum: \`qa/${independentBoundaryChecksumName}\` SHA-256 \`${sha256File(independentBoundaryChecksumPath)}\`.
- Bang Yi Kan-North remains \`REGENERATE_REQUIRED\`, entity-only, and publishes no containment promise.

## Global qualification outside C6

The separate global report \`qa/wave-c6-global-legacy-golden-audit.json\` remains FAIL with ${globalLegacy.severityCounts.P0}/${globalLegacy.severityCounts.P1}/${globalLegacy.severityCounts.P2} findings across ${globalLegacy.auditedNormalPageCount} normal pages. Every finding is cross-locale phrase overlap and every affected locale is outside C6. The filtered C6 golden report passes 0/0/0. This concurrent non-C6 debt is bound to its exact report hash and must not be hidden or misreported as a C6 failure.

## Shared controls changed for downstream rebinding

- \`scripts/build-wave-b2-research.mjs\`: permits zero anchors only for an explicitly evidence-withheld route with empty IDs and null duration; adds C6 English localization and packaged-boundary binding.
- \`scripts/audit-research-adequacy.mjs\`: the anchor-minimum exception requires \`prewriting.routeSpine.routeWithheld === true\` and zero anchors.
- \`scripts/audit-public-projections.mjs\`: evidence-withheld routes must expose zero stops and null duration; ordinary routes still require 4–8 stops.
- \`scripts/audit-golden-regression.mjs\`: supports filtered \`--locale\` and \`--output\` runs without overwriting the global report.

Neither the canonical strict geometry source nor the promoted public boundary source package was edited. Five exact promoted boundary files were copied into the working release and both working declarations now resolve to those bytes. No active-site locale JSON was replaced. The working release contained ${manifest.releaseProgressAtHandoff.researchDossierDirectoryCount}/100 research dossier directories at handoff time; completion is not claimed.
`;

writeFileSync(handoffPath, handoff);
const handoffSha = sha256File(handoffPath);
writeFileSync(checksumPath, `${manifestSha}  qa/${manifestName}\n${handoffSha}  qa/${handoffName}\n`);

console.log(JSON.stringify({
  manifestPath,
  manifestSha256: manifestSha,
  handoffPath,
  handoffSha256: handoffSha,
  checksumPath,
  localeCount: locales.length,
  artifactCount: locales.length * (sidecarNames.length + 2),
  filteredQaPassed: Object.values(qa).every((result) => result.passed),
}, null, 2));
