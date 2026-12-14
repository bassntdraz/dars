# Module 10 – Bookings & Service Operations

> Source: Google Sheet `20 TCs TR` (ID `1dcSxEENye-giv81krh530RNRmXfgoz95nh-Xf9d5w4A`, last modified 2026-11-09).
> Rows are copied verbatim, including the sheet's own sub-headers. The sheet uses unquoted CSV, so commas inside a field are ambiguous and the rows are not split into columns.
> Status: approved by the user. Expected results are unchanged from the sheet.

```csv
TC ID,Feature,Scenario,Given,When,Then,Expected Result,Test Data,Priority
Module 10 – Bookings & Service Operations
Part 1: Bookings
TR-BOOK-001,Bookings,Verify bookings section and list,Trainer has existing bookings,Opens bookings section,Reviews the list,Relevant bookings are displayed correctly,High
TR-BOOK-002,Bookings,Verify booking details,Trainer has an existing booking,Opens booking details,Reviews booking information,Correct consultation, beneficiary, schedule, and available details are displayed,High
TR-BOOK-003,Bookings,Verify booking status categories,Trainer has bookings in different statuses,Opens available tabs or filters,Reviews each category,Bookings appear under their correct statuses,High
TR-BOOK-004,Bookings,Verify upcoming bookings,Trainer has future bookings,Opens upcoming bookings,Reviews the list,Upcoming bookings are displayed with correct schedule information,High
TR-BOOK-005,Bookings,Verify completed and past bookings,Trainer has completed and past bookings,Opens relevant section,Reviews records,Available past and completed bookings are displayed correctly,High
TR-BOOK-006,Bookings,Verify cancelled bookings,Trainer has cancelled bookings,Opens relevant section,Reviews records,Cancelled bookings display their correct status and details,High
TR-BOOK-007,Bookings,Verify booking schedule and timezone,Trainer has bookings with known scheduled times,Opens booking details,Checks displayed date and time,Booking schedule follows the website's configured timezone rules,High
TR-BOOK-008,Bookings,Verify booking after cancellation,A booking has been cancelled,Trainer opens booking information,Checks status and details,Booking reflects its latest cancellation state,High
TR-BOOK-009,Bookings,Verify booking after session completion,A booking session has been completed,Trainer opens booking information,Checks status and session details,Booking reflects the latest completion state,High
TR-BOOK-010,Bookings,Verify booking search and filters,Booking list provides search or filters,Searches and filters existing bookings,Reviews results,Results match the selected criteria,Medium
TR-BOOK-011,Bookings,Verify booking empty state and pagination,Trainer has no bookings or list spans multiple pages,Opens list or navigates pages,Reviews displayed state,Appropriate empty state and correct pagination are displayed,Medium
TR-BOOK-012,Bookings,Verify booking data isolation,Multiple trainers have separate bookings,Trainer opens bookings section,Reviews records,Only bookings related to the logged-in trainer are displayed,High
Part 2: Trainer Service Settings
TR-SET-001,Service Settings,Verify service settings access,Trainer is logged in and approved,Opens service settings,Reviews settings,Available trainer service settings are displayed,High
TR-SET-002,Service Settings,Verify course commission display,Course commission is configured,Opens course service settings,Checks commission value,Current configured course commission is displayed correctly,High
TR-SET-003,Service Settings,Verify consultation commission display,Consultation commission is configured,Opens consultation service settings,Checks commission value,Current configured consultation commission is displayed correctly,High
TR-SET-004,Service Settings,Verify consultation fines and penalties display,Consultation fines or penalties are configured,Opens relevant settings,Reviews displayed values,Current configured values are displayed correctly,High
TR-SET-005,Service Settings,Verify settings persistence,Trainer has editable service settings,Updates an allowed setting and saves,Refreshes the page,Saved value remains displayed correctly,High
TR-SET-006,Service Settings,Verify settings validation,Service settings contain editable fields,Enters invalid values according to approved validation rules,Attempts to save,Invalid values are rejected with appropriate validation feedback,High
TR-SET-007,Service Settings,Verify settings authorization,Trainer opens service settings,Attempts to modify a read-only or unavailable setting,Checks website response,Trainer cannot change settings that are not editable by the trainer,High
Part 3: Reports & Complaints
TR-REP-001,Reports,Verify reports section access,Trainer has available reports,Opens reports section,Reviews the list,Available reports are displayed correctly,High
TR-REP-002,Reports,Verify report details,Trainer has an existing report,Opens report details,Reviews report information,Correct report details and current status are displayed,High
TR-REP-003,Reports,Verify report status,Trainer has reports in different statuses,Opens reports section,Reviews each report,Each report displays its correct status,High
TR-REP-004,Reports,Verify report association,Trainer has reports related to different bookings,Opens each report,Checks related booking,Each report is associated with the correct booking,High
TR-REP-005,Reports,Verify no-show report display,A booking has a no-show report,Trainer opens the related report,Reviews details,Report information and available decision details are displayed correctly,High
TR-REP-006,Reports,Verify violation report display,A consultation has a violation report,Trainer opens the related report,Reviews details,Report information and available status are displayed correctly,High
TR-REP-007,Reports,Verify report search and empty state,Reports section provides search or has no records,Searches or opens the empty section,Reviews results,Matching reports or appropriate empty state are displayed,Medium
TR-REP-008,Reports,Verify report data persistence,Trainer has existing reports,Refreshes reports section,Opens the same report,Report information and status remain accurate,Medium
```
