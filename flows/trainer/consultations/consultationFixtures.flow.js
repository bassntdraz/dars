// Consultations prepared in advance on disposable trainer A for the Module 3 cases that need an admin decision.
// The admin acts by hand: each prepared consultation is approved (or rejected) once, and the cases use it instead of creating
// a new one and waiting for a decision inside the test. The names are in test-data/trainer/consultation-fixtures.json.
import fs from 'node:fs';
import path from 'node:path';

const FILE = path.resolve('test-data', 'trainer', 'consultation-fixtures.json');

/** The title of a prepared consultation, or undefined when none is recorded for the key. */
export function fixtureTitle(key) {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'))[key];
  } catch {
    return undefined;
  }
}
