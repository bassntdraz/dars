// One place for the folders the framework reads and writes. Specs and flows use these helpers instead of hard-coded
// paths, so a folder can be moved by changing this file only.
//   output/state/       per-run test state and logs that specs share (gitignored)
//   output/playwright/  Playwright output: artifacts, html-report, results.json (set in playwright.config.js; gitignored)
//   reports/            curated deliverables and QA evidence by role/module (tracked); reportFile() writes there
import fs from 'node:fs';
import path from 'node:path';

export const RUNS_DIR = path.resolve('output', 'state');

/** Absolute path of a file under output/state/ (its folder is created when missing). @param {string} name e.g. 'books-core.json' */
export function runFile(name) {
  const file = path.join(RUNS_DIR, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return file;
}

/** Absolute path of a file under reports/ (its folder is created when missing). @param {string} name e.g. 'cross-role/challenges/results/results-batch-2.json' */
export function reportFile(name) {
  const file = path.resolve('reports', name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return file;
}
