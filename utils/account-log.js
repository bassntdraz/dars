// Records every staging account a test run creates, so the number of accounts can be reported.
// Output: output/state/accounts.jsonl (gitignored). One JSON line per registration.
import fs from 'node:fs';
import path from 'node:path';
import { runFile } from '../config/paths.js';

const FILE = runFile('accounts.jsonl');

/** @param {string} phone */
export function recordAccount(phone) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.appendFileSync(FILE, JSON.stringify({ at: new Date().toISOString(), phone }) + '\n');
}
