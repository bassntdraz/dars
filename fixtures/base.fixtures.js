// Shared fixtures for every role. No role-specific logic here.
import { test as base } from '@playwright/test';
import { newRegistrationIdentity } from '../test-data/generators/identity.js';

export const test = base.extend({
  /**
   * Factory for a new, unique registration identity.
   * Use only in tests that need a new account (registration or activation).
   * @returns {() => { phone: string, password: string | undefined, otp: string | undefined }}
   */
  newUser: async ({}, use) => {
    await use(newRegistrationIdentity);
  },
});
