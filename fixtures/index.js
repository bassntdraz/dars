// Single entry point for specs. Import { test, expect } from this file, never from '@playwright/test' directly.
import { mergeTests } from '@playwright/test';
import { test as baseTest } from './base.fixtures.js';
import { test as trainerTest } from './trainer.fixtures.js';
import { roleTest } from './roles.fixtures.js';

export const test = mergeTests(baseTest, trainerTest, roleTest);
export { expect } from '@playwright/test';
export { requireApprovedTrainer, hasApprovedTrainerSession } from './trainer.fixtures.js';
export { requireRole, hasRoleSession, roleSessionPath } from './roles.fixtures.js';
