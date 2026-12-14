// Checks that every Trainer test case ID has exactly one valid status in registry/trainer/index.js.
// Statuses: automated | ready-to-automate | blocked | pending-decision.
//
// Exit code 1 when any ID is unclassified, has an invalid status, or breaks the rules for its status.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOCKER, STATUS, trainerStatus } from '../registry/trainer/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'docs', 'test-cases', 'trainer');
const BLOCKERS_DOC = path.join(SOURCE, 'BLOCKERS.md');
const TESTS = path.join(ROOT, 'tests');
const ACCOUNT_TAG = '@creates-account';
const MODIFIES_TAG = '@modifies-staging';

const ID_PATTERN = /^(TR-[A-Z]+-\d{3}|EDGE-\d{3}),/gm;

function sourceIds() {
  const ids = new Set();
  for (const file of fs.readdirSync(SOURCE)) {
    if (!/^\d{2}-.*\.md$/.test(file)) continue; // only the 12 module files, not BLOCKERS/CONFLICTS/README
    const text = fs.readFileSync(path.join(SOURCE, file), 'utf8');
    for (const m of text.matchAll(ID_PATTERN)) ids.add(m[1]);
  }
  return ids;
}

/** Returns [{ file, text }] for every *.spec.js under dir. */
function specFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...specFiles(full));
    else if (entry.name.endsWith('.spec.js')) out.push({ file: full, text: fs.readFileSync(full, 'utf8') });
  }
  return out;
}

const ids = sourceIds();
const specs = specFiles(TESTS);
const blockersDoc = fs.existsSync(BLOCKERS_DOC) ? fs.readFileSync(BLOCKERS_DOC, 'utf8') : '';
const validCodes = new Set(Object.values(BLOCKER));
const validStatuses = new Set(Object.values(STATUS));
const problems = [];
const unclassified = [];
const counts = {
  [STATUS.AUTOMATED]: 0,
  [STATUS.SCRIPTED]: 0,
  [STATUS.PARTIAL]: 0,
  [STATUS.READY]: 0,
  [STATUS.BLOCKED]: 0,
  [STATUS.PENDING]: 0,
};

for (const id of ids) {
  const entry = trainerStatus[id];
  if (!entry) {
    unclassified.push(id);
    continue;
  }
  if (!validStatuses.has(entry.status)) {
    problems.push(`INVALID STATUS ${id}: "${entry.status}"`);
    continue;
  }
  counts[entry.status]++;
  if (typeof entry.createsAccount !== 'boolean') {
    problems.push(`MISSING createsAccount (true/false) ${id}`);
  }
  if (typeof entry.modifiesStaging !== 'boolean') {
    problems.push(`MISSING modifiesStaging (true/false) ${id}`);
  }

  switch (entry.status) {
    case STATUS.AUTOMATED:
    case STATUS.SCRIPTED: {
      const label = entry.status === STATUS.AUTOMATED ? 'AUTOMATED' : 'SCRIPTED';
      const spec = entry.testTitle && specs.find((s) => s.text.includes(entry.testTitle));
      // "automated" means executed and passing, so it needs evidence. "scripted" means not executed,
      // so it must have none. Scripted never becomes automated without an authorized execution.
      if (entry.status === STATUS.AUTOMATED && !entry.executionEvidence) {
        problems.push(`AUTOMATED WITHOUT executionEvidence ${id}`);
      }
      if (entry.status === STATUS.SCRIPTED && entry.executionEvidence) {
        problems.push(`SCRIPTED BUT HAS executionEvidence (use automated only after an authorized run) ${id}`);
      }
      if (!spec) {
        problems.push(`${label} BUT TEST NOT FOUND ${id}`);
      } else {
        if (entry.createsAccount && !spec.text.includes(ACCOUNT_TAG)) {
          problems.push(`CREATES ACCOUNT BUT MISSING ${ACCOUNT_TAG} TAG ${id} (${path.relative(ROOT, spec.file)})`);
        }
        if (entry.modifiesStaging && !spec.text.includes(MODIFIES_TAG)) {
          problems.push(`MODIFIES STAGING BUT MISSING ${MODIFIES_TAG} TAG ${id} (${path.relative(ROOT, spec.file)})`);
        }
      }
      break;
    }
    case STATUS.READY:
      if (!entry.reason) problems.push(`READY WITHOUT REASON ${id}`);
      break;
    case STATUS.PARTIAL:
      if (!entry.reason) problems.push(`PARTIALLY PREPARED WITHOUT EXACT REASON ${id}`);
      break;
    case STATUS.BLOCKED:
      if (!validCodes.has(entry.code)) problems.push(`BLOCKED WITH UNKNOWN CODE ${id}: "${entry.code}"`);
      if (!entry.reason) problems.push(`BLOCKED WITHOUT REASON ${id}`);
      if (validCodes.has(entry.code) && !blockersDoc.includes(`## ${entry.code}`)) {
        problems.push(`BLOCKER ${entry.code} (${id}) NOT DOCUMENTED IN BLOCKERS.md`);
      }
      break;
    case STATUS.PENDING:
      if (!entry.reason) problems.push(`PENDING WITHOUT REASON ${id}`);
      break;
  }

  // An implemented case (any status) must point at a real test in a spec file, so no placeholder
  // stands in for it. Scripted and automated are checked above; this covers the other statuses.
  if (entry.testTitle && entry.status !== STATUS.AUTOMATED && entry.status !== STATUS.SCRIPTED) {
    const spec = specs.find((s) => s.text.includes(entry.testTitle));
    if (!spec) {
      problems.push(`IMPLEMENTED TEST NOT FOUND ${id} (status ${entry.status})`);
    } else {
      if (entry.createsAccount && !spec.text.includes(ACCOUNT_TAG)) {
        problems.push(`CREATES ACCOUNT BUT MISSING ${ACCOUNT_TAG} TAG ${id} (${path.relative(ROOT, spec.file)})`);
      }
      if (entry.modifiesStaging && !spec.text.includes(MODIFIES_TAG)) {
        problems.push(`MODIFIES STAGING BUT MISSING ${MODIFIES_TAG} TAG ${id} (${path.relative(ROOT, spec.file)})`);
      }
    }
  }
}

for (const id of Object.keys(trainerStatus)) {
  if (!ids.has(id)) problems.push(`REGISTRY ID NOT IN SOURCE ${id}`);
}

// Unclassified IDs are summarized by module. Use --verbose to list every ID.
const byModule = {};
for (const id of unclassified) {
  const mod = id.replace(/-\d{3}$/, '');
  (byModule[mod] ||= []).push(id);
}

const classified = Object.values(counts).reduce((a, b) => a + b, 0);
console.log(`Trainer test cases in source: ${ids.size}`);
console.log(`Automated: ${counts[STATUS.AUTOMATED]} | Scripted: ${counts[STATUS.SCRIPTED]} | Partially Prepared: ${counts[STATUS.PARTIAL]} | Ready to Automate: ${counts[STATUS.READY]} | Blocked: ${counts[STATUS.BLOCKED]} | Pending Decision: ${counts[STATUS.PENDING]}`);
console.log(`Classified: ${classified} of ${ids.size} | Unclassified: ${unclassified.length}`);
if (unclassified.length) {
  console.log('\nUnclassified by module:');
  for (const [mod, list] of Object.entries(byModule)) {
    console.log(`  ${mod.padEnd(9)} ${String(list.length).padStart(3)}  (${list[0]} … ${list[list.length - 1]})`);
  }
  if (process.argv.includes('--verbose')) console.log(`\nAll unclassified: ${unclassified.join(', ')}`);
}
if (unclassified.length) process.exitCode = 1;
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exitCode = 1;
} else if (unclassified.length) {
  console.log(`\nNot complete: ${unclassified.length} ID(s) still need a status. No registry entries were found for them.`);
} else {
  console.log('\nAll IDs have exactly one valid status.');
}
