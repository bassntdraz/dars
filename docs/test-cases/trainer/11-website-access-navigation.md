# Module 11 – Website Access & Navigation

> Source: Google Sheet `20 TCs TR` (ID `1dcSxEENye-giv81krh530RNRmXfgoz95nh-Xf9d5w4A`, last modified 2026-11-09).
> Rows are copied verbatim, including the sheet's own sub-headers. The sheet uses unquoted CSV, so commas inside a field are ambiguous and the rows are not split into columns.
> Status: approved by the user. Expected results are unchanged from the sheet.

```csv
TC ID,Feature,Scenario,Given,When,Then,Expected Result,Test Data,Priority
Module 11 – Website Access & Navigation
Part 1: Login & Session Management
TR-AUTH-001,Login,Verify trainer login,Trainer account is approved and active,Enters valid credentials and submits,Opens the website,Trainer logs in and reaches the appropriate page,High
TR-AUTH-002,Login,Verify invalid credentials,Trainer is on login page,Enters invalid credentials,Submits login,Login is rejected with appropriate feedback,High
TR-AUTH-003,Login,Verify required login fields,Trainer is on login page,Submits empty or incomplete fields,Checks validation,Required field validation is displayed correctly,High
TR-AUTH-004,Login,Verify suspended account login,Trainer account is suspended,Attempts to log in,Submits credentials,Website follows the configured suspended-account behavior,High
TR-AUTH-005,Session,Verify logout,Trainer is logged in,Clicks Logout,Checks resulting page,Trainer is logged out successfully,High
TR-AUTH-006,Session,Verify protected page after logout,Trainer has logged out,Opens a protected page directly,Checks access,Protected content is not accessible without an active session,High
TR-AUTH-007,Session,Verify session persistence after refresh,Trainer is logged in,Refreshes the page,Checks session state,Session remains valid according to configured behavior,Medium
TR-AUTH-008,Session,Verify session expiration,Trainer session has expired,Opens or refreshes a protected page,Checks access,Website handles expired session and redirects or displays the appropriate message,High
TR-AUTH-009,Session,Verify browser back after logout,Trainer has logged out,Uses browser Back,Checks displayed content,Previously protected content is not accessible through the expired session,High
Part 2: Website Navigation & Access
TR-NAV-001,Navigation,Verify main navigation,Trainer is logged in,Opens each available navigation item,Reviews destinations,Each navigation item opens the correct website section,High
TR-NAV-002,Navigation,Verify direct page access,Trainer is logged in,Opens an available trainer page directly by URL,Checks page,Correct page loads with expected content,High
TR-NAV-003,Navigation,Verify unavailable page access,Trainer opens an invalid or unavailable URL,Navigates to the page,Checks response,Website displays an appropriate unavailable-page state,Medium
TR-NAV-004,Navigation,Verify unauthorized page access,Trainer attempts to access a restricted section,Opens the restricted page,Checks response,Restricted content is not displayed,High
TR-NAV-005,Navigation,Verify navigation after refresh,Trainer is on an available website page,Refreshes the page,Checks current route,Correct page remains accessible and content loads appropriately,Medium
TR-NAV-006,Navigation,Verify navigation links,Website contains internal links,Clicks available links,Checks destination,Links navigate to their correct destinations without broken routes,Medium
TR-NAV-007,Navigation,Verify browser back and forward,Trainer navigates between website pages,Uses browser Back and Forward,Checks displayed pages,Navigation history works correctly without unauthorized access,Medium
TR-NAV-008,Navigation,Verify page loading and error handling,Trainer opens a website page with loading or error conditions,Observes the page,Checks displayed state,Website handles loading and errors without broken or misleading content,Medium
```
