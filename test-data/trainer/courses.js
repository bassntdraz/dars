// Data tables for Course test cases, taken from each case's "Test Data" column and expected result
// in docs/test-cases/trainer/02-courses.md. Valid/invalid flags follow the sheet's expected results.
// Only cases with a clear, undisputed rule are included. Cases that are Pending Decision (for example
// price TR-CRS-021 and specialty TR-CRS-014) have no table here until the rule is decided.
import { lengthBoundaries, repeatText, valueCases } from '../generators/boundary.js';

/** TR-CRS-008: title lengths 1, 2, 150, 151. Only 2–150 accepted. */
export const courseTitleCases = lengthBoundaries({ min: 2, max: 150 });

/** TR-CRS-009: leading/trailing spaces are trimmed. Test data: "First Course". */
export const courseTitleTrimCase = { input: '  First Course  ', expected: 'First Course' };

/** TR-CRS-010: description lengths 4, 5, 500, 501. Only 5–500 accepted. */
export const courseDescriptionCases = lengthBoundaries({ min: 5, max: 500 });

/** TR-CRS-015 and TR-CRS-016: 500 accepted, 501 rejected. */
export const longTextCases = [
  { length: 500, text: repeatText(500), valid: true },
  { length: 501, text: repeatText(501), valid: false },
];

/** TR-CRS-017: selected learning topics 0, 1, 20, 21. Only 1–20 accepted. */
export const learningTopicCountCases = valueCases([
  [0, false],
  [1, true],
  [20, true],
  [21, false],
]);

/** TR-CRS-019: lecture count. Only positive integers accepted. */
export const lectureCountCases = valueCases([
  ['', false],
  ['0', false],
  ['-1', false],
  ['1.5', false],
  ['3', true],
]);

/** TR-CRS-020: total duration in minutes. Only integers from 5 accepted. */
export const totalDurationCases = valueCases([
  ['4', false],
  ['5', true],
  ['6', true],
  ['-1', false],
  ['5.5', false],
]);

/** TR-CRS-031: lecture title lengths 1, 2, 100, 101. Only 2–100 accepted. */
export const lectureTitleCases = lengthBoundaries({ min: 2, max: 100 });

/**
 * TR-CRS-005: cover image files. Accepted: JPG, JPEG, PNG within 2MB. Rejected: PDF, and 2MB + 1 byte.
 * Fixture files for these do not exist yet; they will be generated when the case is implemented.
 */
export const coverImageCases = [
  { name: 'cover.jpg', valid: true },
  { name: 'cover.jpeg', valid: true },
  { name: 'cover.png', valid: true },
  { name: 'cover.pdf', valid: false },
  { name: 'cover-over-2mb.jpg', valid: false, note: '2MB + 1 byte' },
];

/** Case ID → data table, for data-driven specs. */
export const courseDataByCase = {
  'TR-CRS-005': coverImageCases,
  'TR-CRS-008': courseTitleCases,
  'TR-CRS-010': courseDescriptionCases,
  'TR-CRS-015': longTextCases,
  'TR-CRS-016': longTextCases,
  'TR-CRS-017': learningTopicCountCases,
  'TR-CRS-019': lectureCountCases,
  'TR-CRS-020': totalDurationCases,
  'TR-CRS-031': lectureTitleCases,
};
