// Fixtures for the other roles used by cross-role tests: admin, a second trainer, the disposable trainers, the
// read-only data trainer, and the students. Each role's session is saved by auth/setup/role.setup.js.
// A role is not used until its session file exists. Tests call requireRole(test, role, dataIds) so that a
// missing account skips them with a precise reason.
//
// Safety: the primary trainer (TRAINER_PHONE) and the data trainer are NEVER modified or deleted. Tests that
// change or delete data must use a disposable trainer (DISPOSABLE_ROLES in config/env.js).
import fs from 'node:fs';
import path from 'node:path';
import { test as base } from '@playwright/test';
import { ROLE_ENV, hasRole } from '../config/env.js';

/** Saved session file for one role (gitignored under auth/.auth/). */
export function roleSessionPath(role) {
  return path.resolve('auth', '.auth', `${role}.json`);
}

/** True when the role's credentials are set and its session file exists. */
export function hasRoleSession(role) {
  return hasRole(role) && fs.existsSync(roleSessionPath(role));
}

/**
 * Skips every test in the describe block when any listed role is not available.
 * @param {import('@playwright/test').TestType<any, any>} t
 * @param {string|string[]} roles one or more keys of ROLE_ENV
 * @param {string} dataIds data IDs from REQUIRED-TEST-DATA.md that the tests need, shown in the skip reason
 */
export function requireRole(t, roles, dataIds = '') {
  const list = Array.isArray(roles) ? roles : [roles];
  t.beforeEach(() => {
    const missing = list.filter((r) => !hasRoleSession(r));
    t.skip(
      missing.length > 0,
      `Needs ${missing.map((r) => `${ROLE_ENV[r].label} (${ROLE_ENV[r].phone}, ${ROLE_ENV[r].password})`).join(' and ')}, and the role setup must have run. ${dataIds ? `Data: ${dataIds}.` : ''}`,
    );
  });
}

function roleFixture(role) {
  return async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: roleSessionPath(role) });
    const page = await context.newPage();
    await use(page);
    await context.close();
  };
}

/** Pages opened with the saved session of each other role. Use them only after requireRole(). */
export const roleTest = base.extend({
  adminPage: roleFixture('admin'),
  secondTrainerPage: roleFixture('secondTrainer'),
  disposableTrainerAPage: roleFixture('disposableTrainerA'),
  disposableTrainerBPage: roleFixture('disposableTrainerB'),
  dataTrainerPage: roleFixture('dataTrainer'),
  studentPage: roleFixture('student'),
  graduateStudent2Page: roleFixture('graduateStudent2'),
  schoolStudentPage: roleFixture('schoolStudent'),
  disposableStudentPage: roleFixture('disposableStudent'),
  suspendedTrainerPage: roleFixture('suspendedTrainer'),
  bookTeacherPage: roleFixture('bookTeacher'),
  bookGuardianPage: roleFixture('bookGuardian'),
  newGuardianPage: roleFixture('newGuardian'),
  bookStudentPage: roleFixture('bookStudent'),
  chStudentBPage: roleFixture('chStudentB'),
  chAssistantPage: roleFixture('chAssistant'),
  chStudentCPage: roleFixture('chStudentC'),
  chStudentDPage: roleFixture('chStudentD'),
  chStudentEPage: roleFixture('chStudentE'),
  chStudentFPage: roleFixture('chStudentF'),
});
