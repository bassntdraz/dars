// Shared registration steps used by every role:
//   account details -> verification method -> OTP -> role selection
// Role-specific profile and document steps live in flows/registration/<role>.js.
import { expect } from '@playwright/test';
import { RegisterPage } from '../../pages/shared/RegisterPage.js';
import { OtpPage } from '../../pages/shared/OtpPage.js';
import { RoleSelectPage } from '../../pages/shared/RoleSelectPage.js';
import { recordAccount } from '../../utils/account-log.js';

/**
 * Creates a new account up to and including OTP verification.
 * @param {import('@playwright/test').Page} page
 * @param {string} baseUrl
 * @param {{ phone: string, password: string | undefined, otp: string | undefined }} identity
 */
export async function registerNewAccount(page, baseUrl, identity) {
  const register = new RegisterPage(page);
  await register.startFromLogin(baseUrl);
  await register.expectDefaultCountryCode();
  await register.fillAccountDetails({ phone: identity.phone, password: identity.password });
  await register.continue();
  await register.confirmVerificationMethod();

  const otp = new OtpPage(page);
  await otp.expectOpened();
  await otp.enterCode(identity.otp);
  await otp.confirm();
  // The account exists on staging once OTP is confirmed, even if the test stops early.
  recordAccount(identity.phone);
}

/**
 * Selects a role after OTP. The role option is passed by each role's flow.
 * @param {import('@playwright/test').Page} page
 * @param {RegExp} roleName accessible name of the role option
 */
export async function selectRole(page, roleName) {
  const roles = new RoleSelectPage(page);
  await roles.expectOpened();
  await roles.select(roleName);
  await roles.continue();
}

export { expect };
