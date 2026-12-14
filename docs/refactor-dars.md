# Dars framework refactor (roles first, modules inside each role)

Backup of the pre-refactor project: `C:\Users\Nami-Test\playwright-project-backup-before-dars-refactor`.

## Module mapping (old -> new)

| Old | New |
|---|---|
| tests/books/01-teacher | tests/teacher/books |
| tests/books/02-student | tests/student/books |
| tests/books/03-guardian | tests/guardian/books |
| tests/books/04-cross-role | tests/cross-role/books |
| tests/challenges/01-teacher | tests/teacher/challenges |
| tests/challenges/02-student | tests/student/challenges |
| tests/challenges/tc | tests/cross-role/challenges |
| tests/accounts | tests/cross-role/accounts |
| tests/clickup-verify | tests/cross-role/clickup-verify |
| flows/registration.flow.js, flows/roles/* | flows/registration/* |
| flows/login.flow.js | flows/shared/login.flow.js |
| apiClient (inside flows/books.flow.js) | flows/shared/api-client.js (imported directly by every spec and flow that needs it) |
| flows/adminDecision, cmPhase | flows/admin/ |
| flows/{bookings,consultation*,contentChange,contentRequests,course*,profile,wallet*} | flows/trainer/<module>/ (bookings, consultations, content, courses, profile, wallet) |
| flows/{provisionalScreen,trainerContent} | flows/trainer/ |
| flows/{studentConsultation,studentRating,chatStudent} | flows/student/{consultations,ratings,chat}/ |
| flows/books.flow.js, challenges.flow.js | flows/teacher/books/, flows/teacher/challenges/ |
| flows/booksStudent.flow.js | flows/student/books/ |
| .docs/ | docs/ |
| test-results/, playwright-report/, test-results/results.json | results/artifacts, results/html-report, results/results.json |

Unchanged: tests/trainer/01..12, tests/student/01-registration, tests/guardian/01..04, auth/, fixtures/, pages/, components/,
registry/ (was blocked/), test-data/, reports/, output/state/, config/.

## Execution order

Playwright runs files alphabetically. Books and Challenges specs share state through `output/state/*.json` (teacher first), and the
role-first folders sort differently from the old 01-teacher/02-student/03-guardian/04-cross-role numbering.
`npm run test:books` and `npm run test:challenges` (scripts/run-ordered.js) restore the original order.

## Kept on purpose

- `output/state/` stays (1112 files of runtime state; paths are hard-coded in ~40 specs). It is the test-state folder, gitignored.
- `flows/courses.flow.js` is not a duplicate of `courseCreate.flow.js` (it holds one Step 2 helper used by two specs).
- Root folder rename to `Dars` is a manual step (the editor and the Claude session run inside the folder, which Windows refuses to rename): close VS Code, then run `Rename-Item C:\Users\Nami-Test\playwright-project Dars`. Nothing in the code references the folder name.
- `reports/**` and old markdown under it still mention `.docs/` in historical text.

## Cleanup pass 2

- `config/paths.js` (`runFile`) replaces 52 hard-coded `output/state/...` strings in 29 files.
- 15 unused imports removed. 24 unused exports remain as candidates (not deleted): see the list in the refactor chat.
- `.env.example` now lists every role variable used by `config/env.js`; `.editorconfig` added.
