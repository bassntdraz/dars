# Module 9 – Trainer Dashboard & Performance

> Source: Google Sheet `20 TCs TR` (ID `1dcSxEENye-giv81krh530RNRmXfgoz95nh-Xf9d5w4A`, last modified 2026-11-09).
> Rows are copied verbatim, including the sheet's own sub-headers. The sheet uses unquoted CSV, so commas inside a field are ambiguous and the rows are not split into columns.
> Status: approved by the user. Expected results are unchanged from the sheet.

```csv
TC ID,Feature,Scenario,Given,When,Then,Expected Result,Test Data,Priority
Module 9 – Trainer Dashboard & Performance.
Part 1: Dashboard
TR-DASH-001,Dashboard,Verify dashboard access and layout,Trainer is logged in and approved,Opens Dashboard,Reviews displayed sections,Dashboard loads successfully and all available sections are displayed correctly,High
TR-DASH-002,Dashboard,Verify dashboard statistics,Trainer has courses, consultations, students, and bookings,Opens Dashboard,Checks statistics,Statistics reflect the trainer's available data and counting rules,High
TR-DASH-003,Dashboard,Verify dashboard empty state,Trainer has no platform activity,Opens Dashboard,Reviews sections,Appropriate empty states are displayed,Medium
TR-DASH-004,Dashboard,Verify dashboard navigation,Dashboard contains navigation shortcuts,Clicks each shortcut,Checks destination,Each shortcut opens the correct website section,High
TR-DASH-005,Dashboard,Verify dashboard data persistence,Trainer has existing dashboard data,Refreshes Dashboard,Reviews statistics,Data remains accurate after refresh,Medium
TR-DASH-006,Dashboard,Verify dashboard data isolation,Multiple trainers have different data,Trainer opens Dashboard,Reviews displayed data,Only the logged-in trainer's data is displayed,High
TR-DASH-007,Dashboard,Verify dashboard after status changes,Course, consultation, or booking status has changed,Opens Dashboard,Checks related statistics,Dashboard reflects updated data according to applicable counting rules,High
TR-DASH-008,Dashboard,Verify dashboard loading and error states,Dashboard data is loading or unavailable,Opens Dashboard,Observes displayed state,Loading and error states are handled correctly,Medium
Part 2: Students & Subscribers
TR-STU-001,Students,Verify students section and list,Trainer has existing subscribers,Opens Students or Subscribers,Reviews the list,Relevant subscribers are displayed correctly,High
TR-STU-002,Students,Verify subscriber details and course association,Student is enrolled in trainer's course,Opens subscriber details,Checks student and course information,Correct available student details and course association are displayed,High
TR-STU-003,Students,Verify multiple course subscriptions,Student is enrolled in multiple trainer courses,Opens subscriber information,Reviews subscriptions,All applicable subscriptions are displayed correctly,High
TR-STU-004,Students,Verify subscriber search and empty results,Subscribers list has search functionality,Searches for matching and unmatched information,Reviews results,Matching subscribers appear; unmatched searches display an appropriate empty state,Medium
TR-STU-005,Students,Verify subscriber pagination,Subscriber list contains multiple pages,Navigates between pages,Reviews records,Pagination works without missing or duplicating records,Medium
TR-STU-006,Students,Verify subscriber data after status changes,Subscription has been cancelled, refunded, or course hidden,Opens related subscriber information,Checks subscription status,Latest available subscription state is displayed correctly,High
TR-STU-007,Students,Verify subscriber data isolation,Multiple trainers have different subscribers,Trainer opens subscribers section,Reviews list,Only subscribers related to the logged-in trainer are displayed,High
Part 3: Performance & Ratings Summary
TR-PER-001,Performance,Verify course and consultation counts consistency,Trainer has content with known statuses,Compares Dashboard with Courses and Consultations sections,Checks displayed totals,Counts follow consistent applicable rules,High
TR-PER-002,Performance,Verify students and bookings counts consistency,Trainer has known subscriber and booking records,Compares Dashboard with available website records,Checks totals,Displayed counts are consistent with applicable records,High
TR-PER-003,Performance,Verify ratings summary consistency,Trainer has course and consultation ratings,Compares Dashboard summary with ratings sections,Checks displayed rating,Summary matches available rating data and calculation rules,High
TR-PER-004,Performance,Verify performance data after updates,Course, consultation, booking, or rating data has changed,Refreshes Dashboard,Reviews statistics,Relevant performance information is updated correctly,Medium
TR-PER-005,Performance,Verify performance data isolation,Multiple trainers have separate data,Trainer opens performance information,Reviews statistics,Only the logged-in trainer's performance data is displayed,High
```
