// @ts-check
import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env.js';

/**
 * Browsers: Chromium by default. Firefox and WebKit run only when enabled,
 * e.g. BROWSERS=chromium,firefox,webkit
 */
const browsers = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
].filter((b) => env.browsers.includes(b.name));

/**
 * Existing approved trainer. Used only by the authenticated project below.
 * The setup runs only when TRAINER_PHONE and TRAINER_PASSWORD are set.
 * Without them, authenticated tests skip with a reason that names the variables.
 */
const SETUP = 'trainer-existing-setup';
const ROLE_SETUP = 'role-setup';
// Other roles (admin, second approved trainer, student). Each logs in only when its variables are set
// (config/env.js, ROLE_ENV). Tests that need a role skip with a reason when it is not set up.
const roleSetupProjects = env.hasAnyRole
  ? [{ name: ROLE_SETUP, testDir: './auth/setup', testMatch: /role\.setup\.js/ }]
  : [];
const setupProjects = [
  ...(env.hasApprovedTrainer ? [{ name: SETUP, testDir: './auth/setup', testMatch: /trainer-existing\.setup\.js/ }] : []),
  ...roleSetupProjects,
];

/**
 * Test folders that need a logged-in approved trainer.
 * Registration and new-account tests (folder 01 and shared/student flows) do not depend on this.
 */
const AUTHENTICATED_TESTS = /tests[\\/]trainer[\\/](0[2-9]|1[0-2])-/;
// Books module (tests/<role>/books/: teacher, student, guardian, cross-role): uses the saved role sessions (books teacher, guardian, student).
const BOOKS_TESTS = /tests[\\/][^\\/]+[\\/]books[\\/]/;
// Challenges module (tests/<role>/challenges/): same saved role sessions.
const CHALLENGES_TESTS = /tests[\\/][^\\/]+[\\/]challenges[\\/]/;

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  // Tests create real accounts on staging, so retries would create extra accounts. Keep at 0.
  retries: 0,
  workers: 1,
  timeout: 120_000,
  // All generated output lives under output/ (gitignored): output/playwright/ for Playwright (artifacts, HTML report,
  // results.json) and output/state/ for the per-run state the specs share. Curated deliverables stay in reports/.
  outputDir: 'output/playwright/artifacts',
  // The JSON report feeds scripts/summary.js, which separates Passed, Failed, and Skipped.
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'output/playwright/html-report' }],
    ['json', { outputFile: 'output/playwright/results.json' }],
  ],
  use: {
    baseURL: env.baseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    ...setupProjects,
    // New-account tests: no dependency on an existing approved account.
    ...browsers.map((b) => ({
      ...b,
      name: b.name,
      testIgnore: [AUTHENTICATED_TESTS, BOOKS_TESTS, CHALLENGES_TESTS],
    })),
    // Dashboard and feature tests: need the saved approved-trainer session.
    // Always present, so these tests are never silently omitted. Without an approved
    // account, the trainer fixture reports them as Blocked instead of running.
    ...browsers.map((b) => ({
      ...b,
      name: `${b.name}-authenticated`,
      testMatch: AUTHENTICATED_TESTS,
      dependencies: [...(env.hasApprovedTrainer ? [SETUP] : []), ...(env.hasAnyRole ? [ROLE_SETUP] : [])],
    })),
    // Books tests: need the saved sessions of the books roles.
    ...browsers.map((b) => ({
      ...b,
      name: `${b.name}-books`,
      testMatch: BOOKS_TESTS,
      dependencies: [...(env.hasAnyRole ? [ROLE_SETUP] : [])],
    })),
    // Challenges tests: the books teacher, his assistant and two students.
    ...browsers.map((b) => ({
      ...b,
      name: `${b.name}-challenges`,
      testMatch: CHALLENGES_TESTS,
      dependencies: [...(env.hasAnyRole ? [ROLE_SETUP] : [])],
    })),
  ],
});
