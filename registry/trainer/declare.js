// Declares one test per Trainer test case ID that cannot run yet (blocked, pending decision, or ready
// but not implemented). Each ID gets its own line in the report, reported as Skipped with its reason.
// A skipped declaration is never counted as an executed test (see scripts/summary.js).
//
// Cases that are Automated or Scripted are NOT declared here: their real tests report them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trainerStatus } from './index.js';
import { STATUS } from '../constants.js';

const SOURCE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'test-cases', 'trainer');

/**
 * Reads { id, feature } for every case with the given ID prefix from the source Markdown.
 * Only the first two fields are used; they never contain commas.
 * @param {string} prefix e.g. "TR-CRS"
 */
function readCases(prefix) {
  const cases = [];
  const rowStart = new RegExp(`^(${prefix}-\\d{3}),([^,]*),`);
  for (const file of fs.readdirSync(SOURCE).sort()) {
    if (!/^\d{2}-.*\.md$/.test(file)) continue;
    for (const line of fs.readFileSync(path.join(SOURCE, file), 'utf8').split('\n')) {
      const m = line.match(rowStart);
      if (m) cases.push({ id: m[1], feature: m[2].trim() });
    }
  }
  return cases;
}

/** Skip reason shown in the report for a case that cannot run. */
function skipReason(entry) {
  switch (entry?.status) {
    case STATUS.BLOCKED:
      return `Blocked [${entry.code}]: ${entry.reason}`;
    case STATUS.PENDING:
      return `Pending Decision: ${entry.reason}`;
    case STATUS.PARTIAL:
      return `Partially Prepared: ${entry.reason}`;
    case STATUS.READY:
      return `Ready to Automate: not implemented yet. ${entry.reason}`;
    default:
      return 'Unclassified: no status in registry/trainer/index.js';
  }
}

/**
 * @param {import('@playwright/test').TestType<any, any>} test
 * @param {string} prefix e.g. "TR-CRS"
 * @param {string} groupTitle
 */
export function declareUnrunCases(test, prefix, groupTitle) {
  const cases = readCases(prefix);
  test.describe(groupTitle, () => {
    for (const { id, feature } of cases) {
      const entry = trainerStatus[id];
      // A case with an implemented test (any status) is reported by that test, not by a placeholder.
      if (entry?.status === STATUS.AUTOMATED || entry?.status === STATUS.SCRIPTED || entry?.testTitle) continue;
      test(`${id} | ${feature}`, async () => {
        test.skip(true, skipReason(entry));
      });
    }
  });
}

