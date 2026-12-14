// Generates unique registration identities for new accounts.
// Egyptian mobile format: "12" + 8 digits (timestamp + random), matching earlier passing runs.
import { randomInt } from 'node:crypto';
import { env } from '../../config/env.js';

/**
 * Unique phone number for one registration. Uses REGISTER_PHONE when set.
 * @returns {string}
 */
export function uniquePhone() {
  if (env.registerPhone) return env.registerPhone;
  const time = String(Date.now()).slice(-4);
  const rand = String(randomInt(1000, 9999));
  return `12${time}${rand}`;
}

/**
 * Identity for a new registration.
 * Password comes from REGISTER_PASSWORD; OTP comes from OTP_CODE.
 * @returns {{ phone: string, password: string | undefined, otp: string | undefined }}
 */
export function newRegistrationIdentity() {
  return {
    phone: uniquePhone(),
    password: env.registerPassword,
    otp: env.otpCode,
  };
}
