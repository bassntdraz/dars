// Runs a state-coupled module role by role, in the order the specs depend on each other.
//
// Why: Playwright runs spec files in alphabetical path order. The books and challenges specs share state through
// output/state/*.json (the teacher spec creates the data the student and guardian specs read), and the original layout
// (01-teacher, 02-student, 03-guardian, 04-cross-role) guaranteed teacher -> student -> guardian -> cross-role. With
// roles as the top-level folders the alphabetical order is different, so this script restores the original order.
//
// Usage: node scripts/run-ordered.js <books|challenges> [extra playwright args, e.g. --no-deps --headed]
// Every step runs even if an earlier one fails (the same as one playwright run, which does not stop at a failure);
// the exit code is non-zero if any step failed.
import { spawnSync } from 'node:child_process';

const ORDER = {
  books: ['tests/teacher/books', 'tests/student/books', 'tests/guardian/books', 'tests/cross-role/books'],
  challenges: ['tests/teacher/challenges', 'tests/student/challenges', 'tests/cross-role/challenges'],
};

const [module, ...extra] = process.argv.slice(2);
if (!ORDER[module]) {
  console.error(`Usage: node scripts/run-ordered.js <${Object.keys(ORDER).join('|')}> [playwright args]`);
  process.exit(2);
}

let failed = 0;
for (const dir of ORDER[module]) {
  console.log(`\n=== ${dir} ===`);
  const r = spawnSync('npx', ['playwright', 'test', dir, ...extra], { stdio: 'inherit', shell: true });
  if (r.status !== 0) failed += 1;
}
process.exit(failed ? 1 : 0);
