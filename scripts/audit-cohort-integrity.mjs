import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09';
const releaseDir = path.join(repoRoot, 'working', releaseId);
const inventoryPath = path.join(releaseDir, 'inputs', 'locale-inventory.json');
const localesDir = path.join(releaseDir, 'locales');
const requestedLocaleIds = new Set(
  (process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length) || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
);
const explicitOutput = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length);
const reportPath = explicitOutput
  ? path.resolve(repoRoot, explicitOutput)
  : path.join(releaseDir, 'qa', requestedLocaleIds.size ? 'cohort-integrity-audit-filtered.json' : 'cohort-integrity-audit.json');

const inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
const allRows = Array.isArray(inventory.rows) ? inventory.rows : [];
const rows = allRows.filter((row) => requestedLocaleIds.size === 0 || requestedLocaleIds.has(row.localeId));
const allowed = new Set([
  'source_limited_planning_draft',
  'entity_resolution_pack',
  'field_verification_pack',
]);

const expectedCounts = {};
const currentCounts = {};
const issues = [];
let projectionCount = 0;

for (const row of allRows) {
  const expected = row.current?.cohort;
  expectedCounts[expected] = (expectedCounts[expected] || 0) + 1;
  if (!allowed.has(expected)) {
    issues.push({
      severity: 'P0',
      code: 'INVENTORY_COHORT_INVALID',
      localeId: row.localeId,
      detail: { expected },
    });
  }
}

for (const row of rows) {
  const expected = row.current?.cohort;
  if (!allowed.has(expected)) continue;

  const localePath = path.join(localesDir, `${row.localeId}.json`);
  if (!fs.existsSync(localePath)) continue;
  projectionCount += 1;
  const projection = JSON.parse(fs.readFileSync(localePath, 'utf8'));
  const actual = projection.status?.outputType;
  currentCounts[actual] = (currentCounts[actual] || 0) + 1;
  if (actual !== expected) {
    issues.push({
      severity: 'P0',
      code: 'OUTPUT_TYPE_DRIFT_FROM_FIXED_COHORT',
      localeId: row.localeId,
      rank: row.rank,
      slug: row.slug,
      detail: { expected, actual },
    });
  }
}

const severityCounts = { P0: 0, P1: 0, P2: 0 };
for (const issue of issues) severityCounts[issue.severity] += 1;

const report = {
  schemaVersion: 'citywiki-cohort-integrity-audit-v1',
  releaseId,
  generatedAt: new Date().toISOString(),
  inventoryLocaleCount: allRows.length,
  checkedInventoryLocaleCount: rows.length,
  projectionCount,
  fixedFinalDistribution: expectedCounts,
  currentProjectionDistribution: currentCounts,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
  rule: 'Every locale retains the inventory cohort so the final corpus remains exactly 49 source-limited, 31 entity-resolution, and 20 field-verification artifacts. Promotion requires a separately authorized inventory revision, not prose availability.',
  issues,
};

fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({
  reportPath,
  projectionCount,
  fixedFinalDistribution: expectedCounts,
  currentProjectionDistribution: currentCounts,
  severityCounts,
  passed: report.passed,
}));

if (!report.passed) process.exitCode = 1;
