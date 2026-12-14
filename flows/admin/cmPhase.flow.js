// Admin decisions on content requests, for runs where the admin acts by hand.
//
// With an admin session (auth/.auth/admin.json) the decision runs inside the test through decideContentRequest().
// Without one, the owner decides in the Admin Dashboard and the case runs in two phases:
//   - request phase (default): the test performs the trainer's actions, then stops at the admin step with a skip that
//     names the exact action to take;
//   - verify phase (CM_PHASE=verify): the admin has acted; the test skips the trainer's request and checks the outcome.
// Values the verify phase needs from the request phase are kept with stash() and recall() in output/state/cm-state.json.
import fs from 'node:fs';
import path from 'node:path';
import { hasRoleSession, roleSessionPath } from '../../fixtures/roles.fixtures.js';
import { decideContentRequest } from './adminDecision.flow.js';
import { runFile } from '../../config/paths.js';

const STATE_FILE = runFile('cm-state.json');

export const verifyPhase = () => process.env.CM_PHASE === 'verify';

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; }
}

/** Keeps a value from the request phase for the verify phase. */
export function stash(key, value) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify({ ...readState(), [key]: value }, null, 2));
}

/** Reads a value kept by stash(); undefined when none. */
export const recall = (key) => readState()[key];

/**
 * The admin's decision on the content request of a course.
 * With an admin session it runs now. Otherwise, in the request phase it skips the test with the exact action to take;
 * in the verify phase it returns, because the owner already acted.
 */
export async function adminDecision(test, browser, { title, decision, reason }) {
  if (hasRoleSession('admin')) {
    const context = await browser.newContext({ storageState: roleSessionPath('admin') });
    try {
      await decideContentRequest(await context.newPage(), null, { title, decision, reason });
    } finally {
      await context.close();
    }
    return;
  }
  if (verifyPhase()) return;
  test.skip(true, `Awaiting admin: ${decision} the content request of "${title}"${reason ? ` with the reason "${reason}"` : ''}.`);
}
