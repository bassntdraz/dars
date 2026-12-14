# Standing approvals from the owner

These are decisions the owner gave explicitly. A test or run may rely on them without asking again, unless the environment or the testing scope changes materially.

## Q-AR-02 — Network request interception on staging

- **Date:** 2026-11-15.
- **Decision:** approved, standing.
- **Given by:** the project owner, in the working session for Module 2 (Courses).
- **Applies now to:** TR-CRS-044 (independent lecture upload status) and TR-CRS-061 (retrying a failed lecture upload).
- **Applies in future modules to:** the same kind of testing on staging, meaning browser-side interception of the test's own requests (aborting, delaying or inspecting a request that the test's browser sends), used to simulate an upload failure, a slow response or a dropped connection for one test action.
- **Not covered (ask again if needed):** changing staging server configuration, load or stress tests, cutting the network for other users, running against production, or any change that affects accounts other than the disposable test accounts.
- **Safety rules that stay in force:** interception is installed on the test's own browser context only and is removed when the test ends; it runs on disposable accounts only; the primary and data trainers are never used.

Related open question: Q-AR-02 in `INVENTORY-OPEN-QUESTIONS.md` is answered by this file.
