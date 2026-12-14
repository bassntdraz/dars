# Module 7 – Notifications & Content Management Requests

> Source: Google Sheet `20 TCs TR` (ID `1dcSxEENye-giv81krh530RNRmXfgoz95nh-Xf9d5w4A`, last modified 2026-11-09).
> Rows are copied verbatim, including the sheet's own sub-headers. The sheet uses unquoted CSV, so commas inside a field are ambiguous and the rows are not split into columns.
> Status: approved by the user. Expected results are unchanged from the sheet.

```csv
TC ID,Feature,Scenario,Given,When,Then,Expected Result,Test Data,Priority
Module 7 – Notifications & Content Management Requests
Part 1: Notifications
TR-NOT-001,Notifications,Verify notifications page access,Trainer is logged in,Opens Notifications,Notifications page is displayed,Trainer can access the notifications center,High
TR-NOT-002,Notifications,Verify notifications list,Trainer has received notifications,Opens Notifications,Views the list,All available notifications are displayed with their relevant details,High
TR-NOT-003,Notifications,Verify empty notifications state,Trainer has no notifications,Opens Notifications,Views the page,An appropriate empty state is displayed,Medium
TR-NOT-004,Notifications,Verify unread notification indicator,Trainer has unread notifications,Opens the website,Checks the notification indicator,Unread notifications are reflected in the indicator,High
TR-NOT-005,Notifications,Verify notification read status,Trainer has an unread notification,Opens the notification,Notification is marked as read,Read status is updated correctly,High
TR-NOT-006,Notifications,Verify read status persistence,Trainer has read a notification,Refreshes the page and reopens Notifications,Checks the same notification,Notification remains marked as read,Medium
TR-NOT-007,Notifications,Verify unread count update,Trainer has unread notifications,Reads one notification,Checks the unread count,Unread count decreases correctly,High
TR-NOT-008,Notifications,Verify notification navigation,Trainer receives a notification linked to a course,Clicks the notification,System navigates to the related course,Correct course details are opened,High
TR-NOT-009,Notifications,Verify consultation notification navigation,Trainer receives a consultation-related notification,Clicks the notification,System navigates to the related consultation or booking,Correct related item is opened,High
TR-NOT-010,Notifications,Verify wallet notification navigation,Trainer receives a wallet-related notification,Clicks the notification,System navigates to the relevant wallet section or transaction,Correct wallet information is displayed,Medium
TR-NOT-011,Notifications,Verify chat notification navigation,Trainer receives a new message notification,Clicks the notification,System opens the relevant conversation,Correct conversation is opened,High
TR-NOT-012,Notifications,Verify notification authorization,Trainer receives a notification linked to an item they cannot access,Clicks the notification,System handles the unavailable item safely,No unauthorized content is displayed,High
TR-NOT-013,Notifications,Verify notifications after page refresh,Trainer receives a notification,Refreshes the website,Opens Notifications,The notification remains available,Medium
TR-NOT-014,Notifications,Verify different notification types,Trainer receives notifications for different activities,Opens Notifications,Reviews the notification list,Each notification displays the correct type and related information,High
TR-NOT-015,Notifications,Verify duplicate notifications,A single action generates one notification,Refreshes or revisits Notifications,Checks the notification list,The same event is not duplicated due to refresh or navigation,Medium
TR-NOT-016,Notifications,Verify notification content accuracy,Trainer receives an event notification,Opens the notification,Reviews its title and description,Notification content matches the actual event and related item,High
Part 2: Content Management Requests
TR-CMR-001,Content Requests,Verify content requests page access,Trainer is logged in,Opens Content Management Requests,Requests page is displayed,Trainer can access the requests section,High
TR-CMR-002,Content Requests,Verify empty requests state,Trainer has no submitted requests,Opens the requests page,Views the page,An appropriate empty state is displayed,Medium
TR-CMR-003,Content Requests,Verify requests list,Trainer has submitted multiple requests,Opens the requests page,Reviews the list,All submitted requests are displayed with their relevant details and statuses,High
TR-CMR-004,Content Requests,Verify request status display,Trainer has Pending, Approved, and Rejected requests,Opens the requests list,Checks each request,Each request displays its correct status,High
TR-CMR-005,Content Requests,Verify request details,Trainer has an existing content request,Opens the request,Views its details,Correct request type, related content, submitted data, and status are displayed,High
TR-CMR-006,Content Requests,Verify published course edit request,Trainer owns a published course,Submits an edit request,Checks the course and request list,Request is submitted as Pending, and the published course remains unchanged,High
TR-CMR-007,Content Requests,Verify published course hide request,Trainer owns a published course,Requests to hide the course,Checks the course visibility,Request becomes Pending, and the course remains published until Admin approval,High
TR-CMR-008,Content Requests,Verify published course deletion request,Trainer owns a published course,Submits a deletion request, if the option is available,Checks the course and request list,Request is submitted for Admin review; the published course is not removed before approval,High
TR-CMR-009,Content Requests,Verify published lecture edit request,Trainer owns a published course with a published lecture,Submits an edit request for the lecture,Checks the lecture,Request becomes Pending, and the published lecture remains unchanged,High
TR-CMR-010,Content Requests,Verify published lecture deletion request,Trainer owns a published course with a published lecture,Submits a deletion request for the lecture,Checks the lecture,Request is submitted for Admin review, and the lecture remains available until approval,High
TR-CMR-011,Content Requests,Verify consultation edit request,Trainer owns a published consultation,Submits an edit request,Checks the consultation,Request becomes Pending, and the published consultation remains unchanged,High
TR-CMR-012,Content Requests,Verify consultation hide request,Trainer owns a published consultation,Requests to hide the consultation,Checks its visibility,Request becomes Pending, and the consultation remains available until approval,High
TR-CMR-013,Content Requests,Verify consultation republish request,Trainer owns a hidden consultation,Requests to republish it,Checks the request status,Republish request is submitted as Pending,High
TR-CMR-014,Content Requests,Verify course republish request,Trainer owns a hidden course,Requests to republish it,Checks the request status,Republish request is submitted for Admin approval,High
TR-CMR-015,Content Requests,Verify pending request impact,Trainer has a Pending edit request for published content,Opens the original content,Reviews the displayed data,Original published content remains unchanged until approval,High
TR-CMR-016,Content Requests,Verify approved edit request,Admin approves a pending edit request,Trainer opens the related content,Checks the updated data,Approved changes are applied to the content,High
TR-CMR-017,Content Requests,Verify rejected edit request,Admin rejects a pending edit request,Trainer opens the related content and request,Reviews the result,Original published content remains unchanged, and request status is Rejected,High
TR-CMR-018,Content Requests,Verify rejection reason display,Admin rejects a content request with a reason,Trainer opens the rejected request,Views the request details,Rejection reason is displayed correctly,High
TR-CMR-019,Content Requests,Verify approved hide request,Admin approves a course or consultation hide request,Trainer and beneficiary open the related content,Check visibility,Content is hidden from new beneficiaries according to the applicable content rules,High
TR-CMR-020,Content Requests,Verify hidden course availability for existing subscribers,A published course has existing subscribers and its hide request is approved,Existing subscriber opens the course,Checks course availability,Course remains accessible to existing subscribers,High
TR-CMR-021,Content Requests,Verify approved republish request,Admin approves a republish request,Trainer and beneficiary open the related content,Check visibility,Content becomes available according to its published status,High
TR-CMR-022,Content Requests,Verify rejected hide request,Admin rejects a hide request,Trainer opens the related content,Checks its status and visibility,Content remains published and available as before,High
TR-CMR-023,Content Requests,Verify rejected republish request,Admin rejects a republish request,Trainer opens the related content,Checks its visibility,Content remains hidden,High
TR-CMR-024,Content Requests,Verify request status persistence,A request has received an Admin decision,Trainer refreshes the requests page,Opens the same request,Latest status and decision details remain displayed,Medium
TR-CMR-025,Content Requests,Verify request notification,Admin approves or rejects a content request,Trainer opens Notifications,Checks the related notification,Trainer receives the corresponding decision notification,High
TR-CMR-026,Content Requests,Verify request ownership,Trainer A has submitted a content request,Trainer B opens the requests page,Checks available requests,Trainer B cannot view or access Trainer A's private requests,High
TR-CMR-027,Content Requests,Verify related content after deletion approval,Admin approves a deletion request,Trainer opens the related content,Checks its availability,Deleted content is no longer available according to the approved deletion action,High
TR-CMR-028,Content Requests,Verify student impact after approved lecture changes,A published lecture has enrolled beneficiaries and its edit request is approved,Beneficiary opens the course,Checks the lecture,Beneficiaries receive the approved lecture data according to the updated published content,High
```
