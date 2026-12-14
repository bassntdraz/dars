// Accounts and records the registration-status cases need. Read from the environment, never hard-coded.
// A missing value skips the case that needs it, naming the variable (REQUIRED-TEST-DATA.md, section 0.3).
import process from 'node:process';

export const regData = {
  /** A trainer in Pending status whose account is more than 24 hours old (TR-REG-011). */
  agedPending: { phone: process.env.AGED_PENDING_TRAINER_PHONE, password: process.env.AGED_PENDING_TRAINER_PASSWORD },
  /** A trainer an admin has REJECTED, with rejected information (TR-REG-012, 013). Dedicated test account. */
  rejected: { phone: process.env.REJECTED_TRAINER_PHONE, password: process.env.REJECTED_TRAINER_PASSWORD },
};

/** True when both variables of an account are set. */
export const hasAccount = (account) => Boolean(account.phone && account.password);
