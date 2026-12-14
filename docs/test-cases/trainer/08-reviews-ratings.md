# Module 8 – Reviews & Ratings

> Source: Google Sheet `20 TCs TR` (ID `1dcSxEENye-giv81krh530RNRmXfgoz95nh-Xf9d5w4A`, last modified 2026-11-09).
> Rows are copied verbatim, including the sheet's own sub-headers. The sheet uses unquoted CSV, so commas inside a field are ambiguous and the rows are not split into columns.
> Status: approved by the user. Expected results are unchanged from the sheet.

```csv
TC ID,Feature,Scenario,Given,When,Then,Expected Result,Test Data,Priority
Module 8 – Reviews & Ratings
Part 1: Course Reviews & Ratings
TR-RAT-001,Course Ratings,Verify course ratings section,Trainer has at least one published course with ratings,Opens the course details,Views the ratings section,Course ratings are displayed correctly,High
TR-RAT-002,Course Ratings,Verify ratings list,Course has multiple reviews,Opens the ratings section,Reviews the list,All available reviews are displayed with their correct details,High
TR-RAT-003,Course Ratings,Verify rating score display,Course has received ratings,Opens course ratings,Checks the displayed score,Average rating matches the received ratings,High
TR-RAT-004,Course Ratings,Verify rating count,Course has received multiple ratings,Opens course ratings,Checks the total count,Displayed rating count matches the number of available ratings,High
TR-RAT-005,Course Ratings,Verify rating details,A beneficiary has submitted a review,Trainer opens the review,Checks its details,Correct rating, review text, and beneficiary information are displayed according to privacy rules,High
TR-RAT-006,Course Ratings,Verify rating association,Trainer has multiple courses with different ratings,Opens each course's ratings,Reviews the displayed reviews,Each review is associated with the correct course,High
TR-RAT-007,Course Ratings,Verify ratings after new submission,A beneficiary submits a new course rating,Trainer refreshes the ratings section,Checks the ratings,New rating appears and the average/count are updated correctly,High
TR-RAT-008,Course Ratings,Verify ratings without review text,Beneficiary submits a rating without written feedback, if allowed,Trainer opens the ratings section,Reviews the rating,Rating is displayed correctly without empty or broken review content,Medium
TR-RAT-009,Course Ratings,Verify empty ratings state,Course has no ratings,Trainer opens the ratings section,Views the page,Appropriate empty state is displayed,Medium
TR-RAT-010,Course Ratings,Verify rating persistence,Course has existing ratings,Trainer refreshes the page,Opens the ratings section again,Existing ratings remain available and unchanged,Medium
TR-RAT-011,Course Ratings,Verify ratings after course edit,Course has existing ratings and an approved edit,Trainer opens the course ratings,Reviews the ratings,Existing ratings remain associated with the same course,Medium
TR-RAT-012,Course Ratings,Verify ratings after course hiding,Course has ratings and is hidden,Trainer opens the course details,Views the ratings,Existing ratings remain accessible to the trainer,Medium
Part 2: Consultation Reviews & Ratings
TR-RAT-013,Consultation Ratings,Verify consultation ratings section,Trainer has a consultation with ratings,Opens consultation details,Views the ratings section,Consultation ratings are displayed correctly,High
TR-RAT-014,Consultation Ratings,Verify consultation ratings list,Consultation has multiple reviews,Opens the ratings section,Reviews the list,All available reviews are displayed with their correct details,High
TR-RAT-015,Consultation Ratings,Verify average consultation rating,Consultation has received ratings,Opens consultation ratings,Checks the average score,Displayed average matches the received ratings,High
TR-RAT-016,Consultation Ratings,Verify consultation rating count,Consultation has received multiple ratings,Opens consultation ratings,Checks the total count,Displayed count matches the number of available ratings,High
TR-RAT-017,Consultation Ratings,Verify consultation review details,A beneficiary has submitted a consultation review,Trainer opens the review,Checks its details,Correct rating and review text are displayed,High
TR-RAT-018,Consultation Ratings,Verify rating association,Trainer has multiple consultations with different ratings,Opens each consultation's ratings,Reviews the displayed reviews,Each review belongs to the correct consultation,High
TR-RAT-019,Consultation Ratings,Verify new consultation rating,A beneficiary submits a consultation rating,Trainer refreshes the ratings section,Checks the ratings,New rating appears and average/count are updated correctly,High
TR-RAT-020,Consultation Ratings,Verify empty consultation ratings state,Consultation has no ratings,Trainer opens the ratings section,Views the page,Appropriate empty state is displayed,Medium
TR-RAT-021,Consultation Ratings,Verify consultation rating persistence,Consultation has existing ratings,Trainer refreshes the page,Opens the ratings section again,Existing ratings remain available and unchanged,Medium
TR-RAT-022,Consultation Ratings,Verify ratings after consultation hiding,Consultation has ratings and is hidden,Trainer opens its details,Views the ratings,Existing ratings remain accessible to the trainer,Medium
Part 3: Rating Eligibility & Cross-Role Impact
TR-RAT-023,Rating Eligibility,Verify course rating after enrollment,Beneficiary is enrolled in a course,Completes the course and submits a rating,Trainer opens course ratings,Submitted rating is associated with the correct course,High
TR-RAT-024,Rating Eligibility,Verify consultation rating after session completion,Consultation session is completed,Beneficiary submits a rating,Trainer opens consultation ratings,Submitted rating is associated with the correct consultation,High
TR-RAT-025,Rating Eligibility,Verify rating before course eligibility,Beneficiary is not eligible to rate the course,Attempts to submit a rating,System processes the action,Ineligible beneficiary cannot submit a rating,High
TR-RAT-026,Rating Eligibility,Verify rating before consultation completion,Consultation has not been completed,Beneficiary attempts to submit a rating,System processes the action,Rating cannot be submitted before the required eligibility condition,High
TR-RAT-027,Rating Eligibility,Verify duplicate course rating,Beneficiary has already rated a course,Attempts to submit another rating for the same course,System processes the action,Duplicate rating is prevented or handled according to the defined rating policy,High
TR-RAT-028,Rating Eligibility,Verify duplicate consultation rating,Beneficiary has already rated a consultation,Attempts to submit another rating for the same session,System processes the action,Duplicate rating is prevented or handled according to the defined rating policy,High
TR-RAT-029,Cross-Role,Verify course rating visibility for beneficiary,Beneficiary has submitted a course rating,Opens the same course,Checks the rating information,Rating information is reflected consistently wherever ratings are displayed,Medium
TR-RAT-030,Cross-Role,Verify consultation rating visibility for beneficiary,Beneficiary has submitted a consultation rating,Opens the same consultation,Checks the rating information,Rating information is reflected consistently wherever ratings are displayed,Medium
TR-RAT-031,Cross-Role,Verify trainer rating on profile,Trainer has course and consultation ratings,Beneficiary opens the trainer profile,Checks the displayed rating,Trainer rating information is displayed consistently with the platform's rating calculation rules,High
TR-RAT-032,Cross-Role,Verify rating isolation between trainers,Two trainers have separate rated content,Each trainer opens their ratings,Reviews the results,Each trainer can only view ratings related to their own content,High
TR-RAT-033,Cross-Role,Verify rating after beneficiary account deletion,A beneficiary has submitted ratings and their account is deleted,Trainer opens the ratings section,Checks existing ratings,Existing rating records are handled according to the account deletion policy without incorrect associations,Medium
```
