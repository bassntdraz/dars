// Shared constants for the Trainer status registry.

/** Blocker codes. Each must have a section in docs/test-cases/trainer/BLOCKERS.md (generated). */
export const BLOCKER = Object.freeze({
  NO_APPROVED_TRAINER: 'NO-APPROVED-TRAINER', // needs an existing approved account
  ADMIN_APPROVAL: 'ADMIN-APPROVAL',           // needs admin actions (approve, reject, decide)
  SECOND_ACCOUNT: 'SECOND-ACCOUNT',           // needs a student, another trainer, or an admin
  TIME_BASED: 'TIME-BASED',                   // needs elapsed time, calendar window, or session timing
  PAYMENT: 'PAYMENT',                         // payment gateway not designed or not testable
  EXTERNAL_VIDEO: 'EXTERNAL-VIDEO',           // needs the video provider (Bunny)
  NETWORK_CONTROL: 'NETWORK-CONTROL',         // needs offline, interruption, or concurrency control
  DESTRUCTIVE: 'DESTRUCTIVE',                 // deletes data; needs explicit approval on staging
  NOT_DESIGNED: 'NOT-DESIGNED',               // feature not in the app design
  UNMAPPED_UI: 'UNMAPPED-UI',                 // screen state unreachable without a modifying action or upload
});

/**
 * Status of a test case.
 *   automated          implemented, EXECUTED, and passing. Needs executionEvidence.
 *   scripted           code written and statically checked, NOT executed. Never becomes automated
 *                      without explicit authorization and a real execution result.
 *   partially-prepared page objects and verified locators exist for part of the flow, but the case cannot
 *                      be fully scripted yet. Needs the exact reason.
 *   ready-to-automate  clear requirements, no unresolved decisions, no external blocker, not implemented.
 *   blocked            needs an unavailable external dependency or action. Needs a BLOCKER code.
 *   pending-decision   needs business clarification first.
 */
export const STATUS = Object.freeze({
  AUTOMATED: 'automated',
  SCRIPTED: 'scripted',
  PARTIAL: 'partially-prepared',
  READY: 'ready-to-automate',
  BLOCKED: 'blocked',
  PENDING: 'pending-decision',
});

/** Human-readable text for each blocker code, used to generate BLOCKERS.md. */
export const BLOCKER_INFO = Object.freeze({
  [BLOCKER.NO_APPROVED_TRAINER]: {
    meaning: 'the case needs an existing, admin-approved trainer account to reach the trainer dashboard and its features.',
    why: 'no approved trainer credentials are available, and the trainer cannot be approved from the trainer UI. The screens behind the login have also not been mapped, so selectors cannot be written yet.',
    unblock: 'provide TRAINER_PHONE and TRAINER_PASSWORD for an approved trainer, and allow the screens to be mapped on staging.',
  },
  [BLOCKER.ADMIN_APPROVAL]: {
    meaning: 'the case needs an admin to approve, reject, or decide something on a trainer account or its content.',
    why: 'no admin credentials are available, and admin actions are outside the trainer UI. The admin dashboard is a separate role.',
    unblock: 'provide admin test credentials and an approved way to create the admin state (approve, reject with reason). Confirm the admin role may act on staging.',
  },
  [BLOCKER.SECOND_ACCOUNT]: {
    meaning: 'the case needs a second account: a student, another approved trainer, or an admin acting at the same time.',
    why: 'only one role can be driven today, and no second account is available.',
    unblock: 'provide the extra accounts (student, second approved trainer) and approve cross-role tests.',
  },
  [BLOCKER.TIME_BASED]: {
    meaning: 'the case needs elapsed time, a calendar window, or a session timing condition that cannot be reproduced on demand.',
    why: 'the test would have to wait hours, or the account would have to be backdated. Neither is possible with the current access.',
    unblock: 'provide a pre-aged test account or a staging-only way to set time-dependent state.',
  },
  [BLOCKER.PAYMENT]: {
    meaning: 'the case needs a real or simulated payment.',
    why: 'the payment gateway is not designed or not testable on staging.',
    unblock: 'provide a payment test mode or a way to simulate paid transactions.',
  },
  [BLOCKER.EXTERNAL_VIDEO]: {
    meaning: 'the case needs the external video provider (Bunny).',
    why: 'no valid provider video ID or provider access is available, and the provider behaviour is undocumented.',
    unblock: 'provide a valid Bunny video ID and confirm how invalid IDs are validated.',
  },
  [BLOCKER.NETWORK_CONTROL]: {
    meaning: 'the case needs a controlled failure: a failed upload, an interrupted connection, or concurrent actions.',
    why: 'the automation has no safe, approved way to force an upload or network failure on staging.',
    unblock: 'approve network interception (Playwright route/offline control) against staging, or provide a way to force failures.',
  },
  [BLOCKER.DESTRUCTIVE]: {
    meaning: 'the case deletes data.',
    why: 'deletion on staging needs explicit approval and conflicts with the no-cleanup rule.',
    unblock: 'explicit approval to delete data on staging, with a disposable account.',
  },
  [BLOCKER.UNMAPPED_UI]: {
    meaning: 'the case needs a screen or state that cannot be reached during read-only inspection, so its locators are not verified.',
    why: 'reaching it needs a modifying action: an upload, a save, or a submit. Those were not allowed, and selectors are never guessed.',
    unblock: 'authorize the specific action on staging (for example uploading a cover image and intro video so Step 1 can pass), then map the next screen.',
  },
  [BLOCKER.NOT_DESIGNED]: {
    meaning: 'the feature is not in the app design.',
    why: 'there is nothing to automate until the feature exists.',
    unblock: 'confirm the feature is in scope and designed.',
  },
});
