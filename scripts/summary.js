// Run summary from Playwright's JSON report (output/playwright/results.json).
// Reports Passed, Failed, and Skipped separately. A skipped test is never counted as executed.
// Skips are grouped by reason: missing secrets, blocked, or other.
//
// Writes Markdown to $GITHUB_STEP_SUMMARY when set, otherwise to the console.
// Exit code 1 when any test failed, or when no test was executed (everything skipped).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPORT = path.join(ROOT, 'output', 'playwright', 'results.json');

if (!fs.existsSync(REPORT)) {
  console.error(`No report found at ${path.relative(ROOT, REPORT)}. Did the tests run?`);
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(REPORT, 'utf8'));
const rows = [];

function walk(suite, trail) {
  const here = suite.title && !suite.file ? [...trail, suite.title] : trail;
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const last = test.results?.[test.results.length - 1];
      let status;
      if (test.status === 'skipped' || last?.status === 'skipped') status = 'skipped';
      else if (test.status === 'expected') status = 'passed';
      else status = 'failed'; // unexpected, flaky, timedOut, interrupted
      const skip = (test.annotations ?? []).find((a) => a.type === 'skip' || a.type === 'fixme');
      rows.push({
        title: [...here, spec.title].join(' › '),
        project: test.projectName,
        status,
        reason: skip?.description ?? '',
      });
    }
  }
  for (const child of suite.suites ?? []) walk(child, here);
}
for (const suite of report.suites ?? []) walk(suite, []);

const passed = rows.filter((r) => r.status === 'passed');
const failed = rows.filter((r) => r.status === 'failed');
const skipped = rows.filter((r) => r.status === 'skipped');
const executed = passed.length + failed.length;

const reasonKind = (reason) => {
  if (/^Missing environment variables/i.test(reason)) return 'Skipped: missing secrets / environment variables';
  if (/^Blocked \[/i.test(reason)) return 'Skipped: blocked (needs an unavailable dependency)';
  if (/^Pending Decision:/i.test(reason)) return 'Skipped: pending decision (needs business clarification)';
  if (/^Partially Prepared:/i.test(reason)) return 'Skipped: partially prepared (locators verified for part of the flow)';
  if (/^Ready to Automate:/i.test(reason)) return 'Skipped: ready to automate, not implemented yet';
  if (/^Unclassified:/i.test(reason)) return 'Skipped: unclassified';
  return 'Skipped: other';
};

const lines = [];
lines.push('## Test run summary', '');
lines.push('| Result | Count |', '|---|---|');
lines.push(`| Passed | ${passed.length} |`);
lines.push(`| Failed | ${failed.length} |`);
lines.push(`| Skipped | ${skipped.length} |`);
lines.push(`| **Executed (passed + failed)** | **${executed}** |`, '');

if (executed === 0) {
  lines.push(
    '> **WARNING: no test was executed.** Everything was skipped. This run is not a successful execution.',
    '',
  );
}
if (failed.length) {
  lines.push('### Failed', '');
  for (const r of failed) lines.push(`- ${r.title} [${r.project}]`);
  lines.push('');
}
if (skipped.length) {
  lines.push('### Skipped', '');
  const groups = {};
  for (const r of skipped) (groups[reasonKind(r.reason)] ||= []).push(r);
  for (const [kind, list] of Object.entries(groups)) {
    lines.push(`**${kind}** (${list.length})`, '');
    for (const r of list) lines.push(`- ${r.title} [${r.project}]${r.reason ? ` — ${r.reason}` : ''}`);
    lines.push('');
  }
}

const text = lines.join('\n');
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + '\n');
console.log(text);

if (failed.length || executed === 0) process.exitCode = 1;
