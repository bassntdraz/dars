// Records and files the Module 2 tests need beyond the ones in config/env.js (env.data). Each value is read from the
// environment (the local .env, gitignored). Nothing is invented: a missing value makes the test that needs it skip with
// the data ID, and the data is described in docs/test-cases/trainer/REQUIRED-TEST-DATA.md.
//
// Records named here live on a DISPOSABLE trainer (A) unless said otherwise, because the tests that use them change them.
import process from 'node:process';
import { env } from '../../config/env.js';

const e = (name) => process.env[name];

export const crs = Object.freeze({
  // On disposable trainer A.
  publishedCourse: env.data.publishedCourseTitle, // C-03a: a Published course
  publishedCourseWithRoom: e('DATA_PUBLISHED_COURSE_WITH_ROOM_TITLE'), // a Published course whose declared lecture count is above its lectures
  hiddenCourse: env.data.hiddenCourseTitle, // C-06: a Hidden course
  publishedLectureCourse: env.data.publishedCourseTitle, // C-04: the course that holds a published lecture
  publishedLecture: env.data.publishedLectureTitle, // C-04
  rejectedCourse: e('DATA_REJECTED_COURSE_TITLE'), // a Rejected course
  rejectedLectureCourse: e('DATA_REJECTED_LECTURE_COURSE_TITLE'), // a course holding a Rejected lecture
  rejectedLecture: e('DATA_REJECTED_LECTURE_TITLE'), // a Rejected lecture
  courseWithSubscribers: e('DATA_COURSE_WITH_SUBSCRIBERS_TITLE'), // a course a student is subscribed to
  // A real Bunny Stream playback URL for TR-CRS-034 (provider access is needed; Q-API-10).
  validBunnyUrl: e('DATA_VALID_BUNNY_URL'),
  // A real MP4 longer than 2 minutes, for the duration boundary of TR-CRS-007.
  overTwoMinuteVideoPath: e('DATA_VIDEO_OVER_2_MINUTES_PATH'),
  // Read-only records on the data trainer (the Pending course and its Pending lecture).
  pendingCourseOnDataTrainer: env.data.pendingCourseTitle,
});

/**
 * Dedicated courses of disposable trainer A for the Content Management cases (TR-CRS-042 to 051, 054, 055, 063, 064), so
 * one case never disturbs another. Each is Published (an admin approved it) unless said otherwise.
 */
export const cm = Object.freeze({
  edit: e('DATA_CM_EDIT_COURSE'), // TR-CRS-045 and 063: a modification request, then a second request
  hide: e('DATA_CM_HIDE_COURSE'), // TR-CRS-050 (hide request) and 051 (after the admin approves it)
  count: e('DATA_CM_COUNT_COURSE'), // TR-CRS-047: lecture count increase approved by the admin
  reject: e('DATA_CM_REJECT_COURSE'), // TR-CRS-049: a modification request the admin rejects
  lecture: e('DATA_CM_LECTURE_COURSE'), // TR-CRS-042 and 043: two published lectures, "Lecture A" and "Lecture B"
  countSmall: e('DATA_CM_046_COURSE'), // TR-CRS-046: a Published course with room for more lectures
  full: e('DATA_CM_048_COURSE'), // TR-CRS-048: a Published course whose approved lecture count is reached
});

/** Skips the running test when a record is not configured. */
export const needs = (test, value, id, what) => test.skip(!value, `Needs DATA ${id}: ${what}.`);
