# Dars (DRS) Playwright automation

Browser automation for the Dars education platform (staging: `https://designforge-ui.com/DRS`).
Trainer role is implemented first. Other roles (student, parent, teacher, assistant, school, admin) are added later using the same structure.

## Current status

| Area | Status |
|---|---|
| Framework foundation (config, fixtures, page objects, flows, env handling) | Done |
| Trainer registration flow (shared + trainer steps) | Done. TR-REG-001 has a passing registration test but stays Pending Decision (expected Pending status undefined) |
| Student (graduate) registration flow | Done; moved from the original spec, passing |
| Trainer test cases (490 IDs in `docs/test-cases/trainer/`) | **All 490 have a real implemented test** (331 Scripted, 154 Pending Decision with the test written, 5 Automated). No placeholder, Blocked, or Partially Prepared case remains. Only the 5 Automated tests have ever been executed; 239 entries rely on provisional selectors (see INVENTORY-SUMMARY.md section 0) |
| Approved trainer session (authenticated tests) | Credentials in `.env` (TRAINER_PHONE, TRAINER_PASSWORD). Login setup written from a hand-verified sequence; not executed as a test |
| Firefox and WebKit | Configured but not executed; enable with `BROWSERS` |
| GitHub Actions | Applied: PR and nightly run account-free tests only; manual scope selection; one staging run at a time |

## Folder structure

Roles first, then modules inside each role.

```
config/env.js                 environment variables and validation (ROLE_ENV: one saved session per role)
config/paths.js               output/state/ locations (runFile helper); specs never hard-code 'output/state/...'
auth/setup/                   login setup per role; sessions are saved to auth/.auth/<role>.json (gitignored)
fixtures/                     test entry point (index.js), shared, trainer and per-role fixtures
pages/                        page objects and widgets by role: pages/shared, pages/trainer (+ components/ inside each)
flows/                        mirrors tests/: flows/<role>/<module>/
  registration/               shared registration steps + per-role profile steps (student.js, trainer.js)
  shared/                     login flow, api-client.js (bearer-token API client)
  trainer/<module>/           courses, consultations, wallet, profile, content, bookings (+ provisionalScreen, trainerContent)
  student/<module>/           books, chat, consultations, ratings
  teacher/<module>/           books, challenges
  admin/                      admin decisions
tests/
  trainer/01..12-*            Trainer modules (registration, courses, consultations, wallet, profile, chat, ...)
  teacher/books, challenges   Teacher modules
  student/01-registration, books, challenges
  guardian/01..04-*, books    Guardian modules (read-only, regular subscriptions, purchases, remaining) and books
  cross-role/accounts         account provisioning (guardian/student/school student)
  cross-role/books            books cases that span roles
  cross-role/challenges       Challenges test-case batches (teacher + students + assistant)
  cross-role/clickup-verify   ClickUp verification probes
test-data/                    non-sensitive inputs: files/, generators/, trainer/, student/, books/
registry/                     Trainer test-case status registry: registry/trainer/index.js (all IDs), status/<module>.status.js, declare.js (Skipped placeholders)
docs/                         project docs and the 490 Trainer test cases (docs/test-cases/trainer/)
scripts/                      check-coverage, summary, generate-blockers-doc, run-ordered
output/                       generated, gitignored: output/playwright (artifacts, html-report, results.json) and output/state (per-run test state)
reports/                      curated deliverables by role/module (tracked): reports/<role>/<module>/, e.g. trainer/modules, trainer/evidence,
                              cross-role/challenges/{test-cases,results,analysis,probes}; generated output goes to output/ instead
```

- **Shared steps** (`flows/registration/registration.flow.js`) cover account details, verification, OTP, and role selection.
- **Role steps** (`flows/registration/<role>.js`) cover the profile and documents for that role.
- **Authenticated tests** (folders 02–12 of trainer) use a saved approved-trainer session. Without one, they are reported as Blocked, not omitted.

## Setup

```
npm install
npx playwright install chromium
copy .env.example .env          (then fill in the values)
```

Environment variables (see `.env.example`):

| Variable | Used by | Notes |
|---|---|---|
| `BASE_URL` | all | defaults to staging |
| `REGISTER_PASSWORD` | registration | password for new accounts |
| `OTP_CODE` | registration | fixed staging code (per the team) |
| `REGISTER_PHONE` | registration | optional; unset = a unique number per test |
| `TRAINER_PHONE`, `TRAINER_PASSWORD` | authenticated trainer tests | an existing approved trainer |
| `BROWSERS` | all | `chromium` by default; add `firefox,webkit` to enable |

Secrets stay in `.env` locally and in GitHub Secrets for CI. Never commit real values.

## Running tests

```
npm test                    # everything, Chromium
npm run test:trainer        # trainer tests
npm run test:teacher        # teacher modules (books, challenges)
npm run test:student        # student registration
npm run test:student:all    # every student module
npm run test:guardian       # guardian modules
npm run test:cross-role     # accounts, cross-role books/challenges, clickup-verify
npm run test:books          # books, role by role in dependency order (teacher -> student -> guardian -> cross-role)
npm run test:challenges     # challenges, same ordering rule
npm run list                # list every test (compare counts after any refactor)
npm run test:headed         # visible browser, Chromium
npm run test:all-browsers   # Chromium, Firefox, WebKit
npm run coverage            # every Trainer test case ID has exactly one status
```

Run a single file:
```
npx playwright test tests/trainer/01-registration-activation --project=chromium --headed
```

Books and Challenges specs share state through `output/state/*.json` (the teacher spec creates what the student and guardian specs read). Playwright runs files alphabetically, so a plain `playwright test` runs those roles in a different order than the data flows; use `npm run test:books` / `npm run test:challenges` (scripts/run-ordered.js) for a first run. Extra arguments pass through, for example `npm run test:books -- --no-deps --headed`.

## Account creation rules

- Tests that register a new account create real staging accounts. Partial registrations also create an account, so a registration test that stops early still leaves one behind.
- Each registration test generates a unique phone number, unless `REGISTER_PHONE` is set.
- Retries are off (`retries: 0`) so a retry does not create extra accounts.
- Account-free tests and account-creating tests must stay separate in CI (see the workflow proposal).

## Blocked and pending cases

Every Trainer test case ID has one status in `registry/trainer/index.js`:

- **Automated**: implemented, executed, and passing. Needs execution evidence in the registry.
- **Partially Prepared**: page objects and verified locators exist for part of the flow, but the case cannot be fully scripted yet. The exact reason is recorded.
- **Scripted**: code written and statically checked, not executed. Never becomes Automated without an authorized run.
- **Ready to Automate**: clear requirements, no blockers, not implemented yet.
- **Blocked**: cannot run yet, with a code from `BLOCKER`. Explained in `docs/test-cases/trainer/BLOCKERS.md`.
- **Pending Decision**: needs a business decision first. Conflicts are listed in `docs/test-cases/trainer/CONFLICTS.md`.

Nothing is removed. Expected results are not changed to match the live site.

Check the registry:
```
npm run coverage
```

## Conventions

- Specs import `test` and `expect` from `fixtures/index.js`, not from `@playwright/test`.
- Page objects return actions and locators. Assertions stay in the spec or flow.
- Arabic labels are copied from the live site. Do not translate them.
- Use `getByRole`, `getByLabel`, or `#id` selectors that were confirmed on staging.
