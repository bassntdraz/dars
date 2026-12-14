// Central place for environment configuration.
// Values come from process.env; a local .env file (gitignored) is loaded if present.
// Secrets are never defaulted in code. Missing values are reported by the tests that need them.
import process from 'node:process';

try {
  process.loadEnvFile('.env');
} catch {
  // No .env file: rely on real environment variables.
}

const list = (value, fallback) =>
  (value || fallback)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const env = {
  baseUrl: process.env.BASE_URL || 'https://designforge-ui.com/DRS',
  // Verification code for staging. Fixed value per the user; set per run.
  otpCode: process.env.OTP_CODE,
  // Password used for newly registered accounts.
  registerPassword: process.env.REGISTER_PASSWORD,
  // Optional fixed phone for new registrations. If unset, a unique number is generated per test.
  registerPhone: process.env.REGISTER_PHONE,
  // Existing approved trainer. Needed only by tests that require an approved account.
  // Login is by phone (verified on staging). Password is the account password.
  trainerPhone: process.env.TRAINER_PHONE,
  trainerPassword: process.env.TRAINER_PASSWORD,
  // Browsers to run. Chromium is the default.
  browsers: list(process.env.BROWSERS, 'chromium'),
  // Admin dashboard host. DOCUMENTED but NOT verified (docs/01 section 2: twenty.namiprotoflio.com/ar/dashboard); the admin
  // is a separate web app. Override with ADMIN_BASE_URL once the real URL is confirmed (Q-RP-01).
  adminBaseUrl: process.env.ADMIN_BASE_URL || 'https://twenty.namiprotoflio.com',
};

env.hasApprovedTrainer = Boolean(env.trainerPhone && env.trainerPassword);

/**
 * Other roles used by cross-role tests. Each role logs in once through auth/setup/role.setup.js and saves
 * its own session to auth/.auth/<role>.json. A role without credentials is not set up; tests that need it
 * skip with a reason that names the variables (see docs/test-cases/trainer/REQUIRED-TEST-DATA.md).
 */
export const ROLE_ENV = Object.freeze({
  admin: { phone: 'ADMIN_PHONE', password: 'ADMIN_PASSWORD', label: 'Admin' },
  // Second trainer: cross-trainer isolation checks (read-only).
  secondTrainer: { phone: 'SECOND_TRAINER_PHONE', password: 'SECOND_TRAINER_PASSWORD', label: 'second approved trainer' },
  // Disposable trainers: the ONLY trainer accounts that modifying tests may change or delete.
  disposableTrainerA: { phone: 'DISPOSABLE_TRAINER_A_PHONE', password: 'DISPOSABLE_TRAINER_A_PASSWORD', label: 'disposable trainer A' },
  disposableTrainerB: { phone: 'DISPOSABLE_TRAINER_B_PHONE', password: 'DISPOSABLE_TRAINER_B_PASSWORD', label: 'disposable trainer B' },
  // Trainer that holds prepared data. Read-only: never modified, never deleted.
  dataTrainer: { phone: 'DATA_TRAINER_PHONE', password: 'DATA_TRAINER_PASSWORD', label: 'trainer with prepared data (read-only)' },
  // Students: graduate (student), a second graduate, and a school student.
  student: { phone: 'STUDENT_PHONE', password: 'STUDENT_PASSWORD', label: 'graduate student' },
  graduateStudent2: { phone: 'GRADUATE_STUDENT_2_PHONE', password: 'GRADUATE_STUDENT_2_PASSWORD', label: 'second graduate student' },
  schoolStudent: { phone: 'SCHOOL_STUDENT_PHONE', password: 'SCHOOL_STUDENT_PASSWORD', label: 'school student' },
  // A trainer an admin has suspended (none exists yet; TR-AUTH-004 needs it).
  suspendedTrainer: { phone: 'SUSPENDED_TRAINER_PHONE', password: 'SUSPENDED_TRAINER_PASSWORD', label: 'suspended trainer' },
  // A student that tests may delete (none exists yet; TR-RAT-033 needs it).
  disposableStudent: { phone: 'DISPOSABLE_STUDENT_PHONE', password: 'DISPOSABLE_STUDENT_PASSWORD', label: 'disposable student' },
  // Books module (2026-11-17): a teacher, a guardian, and the student who is also the guardian's linked child.
  bookTeacher: { phone: 'BOOK_TEACHER_PHONE', password: 'BOOK_TEACHER_PASSWORD', label: 'books teacher' },
  bookGuardian: { phone: 'BOOK_GUARDIAN_PHONE', password: 'BOOK_GUARDIAN_PASSWORD', label: 'books guardian' },
  // Guardian with three linked children (grades 2 and 3), created 2026-11-26 for the Guardian module.
  newGuardian: { phone: 'NEW_GUARDIAN_PHONE', password: 'NEW_GUARDIAN_PASSWORD', label: 'new guardian with three children' },
  bookStudent: { phone: 'BOOK_STUDENT_PHONE', password: 'BOOK_STUDENT_PASSWORD', label: 'books student (the guardian child)' },
  // Challenges module: a second student and the books teacher's assistant (linked to all his subjects and grades).
  chStudentB: { phone: 'CH_STUDENT_B_PHONE', password: 'CH_STUDENT_B_PASSWORD', label: 'challenges student B' },
  chAssistant: { phone: 'CH_ASSISTANT_PHONE', password: 'CH_ASSISTANT_PASSWORD', label: 'challenges assistant' },
  chStudentC: { phone: 'CH_STUDENT_C_PHONE', password: 'CH_STUDENT_C_PASSWORD', label: 'challenges student C' },
  chStudentD: { phone: 'CH_STUDENT_D_PHONE', password: 'CH_STUDENT_D_PASSWORD', label: 'challenges student D' },
  chStudentE: { phone: 'CH_STUDENT_E_PHONE', password: 'CH_STUDENT_E_PASSWORD', label: 'challenges student E' },
  chStudentF: { phone: 'CH_STUDENT_F_PHONE', password: 'CH_STUDENT_F_PASSWORD', label: 'challenges student F' },
});

/** Roles whose accounts may be modified or deleted by tests (@modifies-staging). Never the primary or data trainer. */
export const DISPOSABLE_ROLES = Object.freeze(['disposableTrainerA', 'disposableTrainerB', 'disposableStudent']);

/** Credentials for one role, read from the environment. */
export function roleCredentials(role) {
  const names = ROLE_ENV[role];
  return { phone: process.env[names.phone], password: process.env[names.password] };
}

/** True when both variables for a role are set. */
export function hasRole(role) {
  const c = roleCredentials(role);
  return Boolean(c.phone && c.password);
}

env.hasAnyRole = Object.keys(ROLE_ENV).some(hasRole);

/**
 * Optional data the content-request tests need (titles of records that exist on staging).
 * The tests use them to find the record and skip with a reason when a value is not set.
 * No value is invented in code.
 */
env.data = Object.freeze({
  publishedCourseTitle: process.env.DATA_PUBLISHED_COURSE_TITLE,
  publishedLectureTitle: process.env.DATA_PUBLISHED_LECTURE_TITLE,
  publishedConsultationTitle: process.env.DATA_PUBLISHED_CONSULTATION_TITLE,
  hiddenCourseTitle: process.env.DATA_HIDDEN_COURSE_TITLE,
  hiddenConsultationTitle: process.env.DATA_HIDDEN_CONSULTATION_TITLE,
  otherTrainerRequestTitle: process.env.DATA_OTHER_TRAINER_REQUEST_TITLE,
  // Records on the data trainer (read-only account).
  ratedConsultationTitle: process.env.DATA_RATED_CONSULTATION_TITLE,
  unratedConsultationTitle: process.env.DATA_UNRATED_CONSULTATION_TITLE,
  pendingCourseTitle: process.env.DATA_PENDING_COURSE_TITLE,
  ratedCourseTitle: process.env.DATA_RATED_COURSE_TITLE,
  bookedConsultationTitle: process.env.DATA_BOOKED_CONSULTATION_TITLE,
  ratedCourse2Title: process.env.DATA_RATED_COURSE_2_TITLE,
  unratedCourseTitle: process.env.DATA_UNRATED_COURSE_TITLE,
  trainerDisplayName: process.env.DATA_TRAINER_DISPLAY_NAME,
  // Records for cross-role rating cases (on a disposable trainer; a student subscribed or booked).
  subscribedCourseTitle: process.env.DATA_SUBSCRIBED_COURSE_TITLE,
  unsubscribedCourseTitle: process.env.DATA_UNSUBSCRIBED_COURSE_TITLE,
  completedConsultationTitle: process.env.DATA_COMPLETED_CONSULTATION_TITLE,
  uncompletedConsultationTitle: process.env.DATA_UNCOMPLETED_CONSULTATION_TITLE,
});

/**
 * Returns the names of required variables that are missing.
 * Tests use this to skip with a clear reason instead of failing mid-flow.
 * @param {...string} names
 * @returns {string[]}
 */
export function missingEnv(...names) {
  return names.filter((name) => !process.env[name]);
}
