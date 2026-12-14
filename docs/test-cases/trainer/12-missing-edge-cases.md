# Trainer Website – Missing Edge Cases

> Source: Google Sheet `20 TCs TR` (ID `1dcSxEENye-giv81krh530RNRmXfgoz95nh-Xf9d5w4A`, last modified 2026-11-09).
> Rows are copied verbatim, including the sheet's own sub-headers. The sheet uses unquoted CSV, so commas inside a field are ambiguous and the rows are not split into columns.
> Status: approved by the user. Expected results are unchanged from the sheet.

```csv
ID,Module,Edge Case / Scenario,Expected Result
Trainer Website – Missing Edge Cases
EDGE-001,Registration,Refresh page while completing profile data,Entered data is retained or handled according to the form's save behavior without corruption.
EDGE-002,Registration,Navigate Back/Forward during profile completion,Previously entered data and current step remain consistent.
EDGE-003,Registration,Upload corrupted, empty, or unsupported file with a valid extension,File is rejected with a clear validation message.
EDGE-004,Registration,Upload a file whose actual content type differs from its extension,Invalid file is rejected.
EDGE-005,Registration,Upload the same certificate/file more than once,Duplicate handling follows the platform rules without unintended duplication.
EDGE-006,Registration,Interrupt file upload or lose connection during upload,No incomplete file is treated as successfully uploaded.
EDGE-007,Registration,Change country/governorate repeatedly before submission,Dependent location fields remain consistent and do not retain invalid previous selections.
EDGE-008,Registration,Submit profile after changing data while an earlier submission is still processing,No duplicate or conflicting submissions are created.
EDGE-009,Courses,Submit the same course multiple times using repeated clicks,Only one submission is created.
EDGE-010,Courses,Refresh or leave the page while creating/editing a course,No misleading success state; data is retained or discarded according to the save behavior.
EDGE-011,Courses,Upload files with identical names but different content,Files are handled independently without accidental replacement.
EDGE-012,Courses,Remove or replace an uploaded file before submitting,Only the currently selected file is submitted.
EDGE-013,Courses,Submit a course after its data becomes outdated due to another action,The website displays the latest valid state and prevents conflicting updates.
EDGE-014,Courses,Add lectures rapidly or submit multiple lecture uploads,Lecture count and submitted lectures remain consistent; no duplicate records.
EDGE-015,Courses,Delete or edit a lecture while another lecture is being uploaded,The final lecture list remains accurate and unaffected by unrelated uploads.
EDGE-016,Courses,Reach the declared lecture limit, then attempt another upload,Additional upload is prevented until the declared count is validly increased and approved.
EDGE-017,Courses,Open a course/lecture details page after its status changes,The displayed status and available actions reflect the latest state.
EDGE-018,Consultations,Submit consultation or schedule changes through repeated clicks,No duplicate consultation or schedule records are created.
EDGE-019,Consultations,Change shared schedule while multiple consultations already exist,All consultations reflect the shared schedule rules without unintended changes to confirmed bookings.
EDGE-020,Consultations,Create overlapping slots across different days or consultations,Conflicting availability is not accepted.
EDGE-021,Consultations,Remove a schedule slot that has an existing booking,Existing confirmed booking remains handled according to the agreed booking rules.
EDGE-022,Consultations,Open an old booking link after the consultation is hidden or changed,The booking details remain accessible only as permitted by the current state.
EDGE-023,Consultations,Start or end a session with delayed page response,Session state is not duplicated or incorrectly changed by repeated actions.
EDGE-024,Consultations,Refresh or reopen the session page after the session ends,The latest session status is displayed and ended sessions cannot be treated as active.
EDGE-025,Wallet,Submit withdrawal while wallet balance changes in another browser session,The request uses the latest available balance and rejects an invalid amount.
EDGE-026,Wallet,Submit withdrawal with decimal values or very small amounts,Amount precision and minimum rules are handled correctly without unexpected rounding.
EDGE-027,Wallet,Double-click withdrawal or top-up submission,Only one financial transaction/request is created.
EDGE-028,Wallet,Refresh or revisit the wallet after a transaction,Balance and transaction history remain consistent; no duplicate transaction appears.
EDGE-029,Wallet,Update or delete a bank account used by a pending withdrawal,Pending request details remain consistent and are not silently altered.
EDGE-030,Wallet,Open withdrawal page before and after the allowed withdrawal period,Availability and submission behavior reflect the current period.
EDGE-031,Profile,Change profile information while another profile page is open,All pages display consistent latest data after refresh.
EDGE-032,Profile,Attempt account deletion more than once or refresh during deletion,No duplicate deletion action; final account state is handled correctly.
EDGE-033,Profile,Access a previously opened protected page after account deletion,Protected content is no longer accessible.
EDGE-034,Chat,Send a message repeatedly due to delayed response,No unintended duplicate messages are sent.
EDGE-035,Chat,Send a message while conversation status changes,Message delivery and conversation state remain consistent.
EDGE-036,Chat,Open the same conversation in multiple tabs and send messages from both,Messages appear in the correct order without losing or duplicating content.
EDGE-037,Chat,Open a conversation after its related booking/course becomes unavailable,Existing conversation behavior follows the platform's access rules.
EDGE-038,Notifications,Open the same notification repeatedly,Read/unread state remains consistent and no duplicate action occurs.
EDGE-039,Notifications,Receive a new notification while viewing the notification list,The list and unread count update correctly without requiring an inconsistent state.
EDGE-040,Notifications,Open a notification whose linked item has been deleted or hidden,Website handles the unavailable destination gracefully.
EDGE-041,Content Requests,Submit multiple requests for the same content before receiving a decision,Duplicate/conflicting requests are prevented or handled according to the request rules.
EDGE-042,Content Requests,Open a request after its related course/lecture/consultation changes status,Request details and current content status remain consistent.
EDGE-043,Content Requests,Refresh the page while submitting a content request,No duplicate request or false success message is displayed.
EDGE-044,Reviews & Ratings,Open ratings while new ratings are added or existing data changes,Displayed ratings, counts, and averages remain consistent after refresh.
EDGE-045,Students,Open a student record after subscription status changes,Student/course relationship reflects the latest available state.
EDGE-046,Students,Search/filter students, then navigate between pages or refresh,Search and filter results remain consistent without showing unrelated records.
EDGE-047,Dashboard,Compare dashboard totals with the corresponding visible lists,Counts and displayed records are consistent according to each metric's definition.
EDGE-048,Dashboard,Open dashboard while some data is loading or unavailable,Available sections remain usable and loading/error states are clear.
EDGE-049,Website General,Open the same account in multiple browser tabs and perform conflicting actions,The website prevents stale or conflicting updates where applicable.
EDGE-050,Website General,Use browser Back/Forward after submitting an action,Previously submitted actions are not accidentally repeated.
EDGE-051,Website General,Lose internet connection during navigation or form submission,Clear error/retry behavior; no false confirmation of an unsuccessful action.
EDGE-052,Website General,Restore internet connection after a failed action,User can retry safely without creating duplicate records.
EDGE-053,Website General,Open protected pages directly using copied URLs,Access is controlled by login and current account permissions.
EDGE-054,Website General,Use browser refresh on a nested page,Page reloads correctly without redirect loops or broken state.
EDGE-055,Website General,Open pages with long text, special characters, or Arabic/English mixed content,Content remains readable and correctly displayed without breaking the layout or actions.
EDGE-056,Website General,Use browser zoom or a smaller viewport,Core content and actions remain accessible and usable.
```
