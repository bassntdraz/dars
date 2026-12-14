// Student (graduate) registration to Home. Not one of the 490 Trainer test cases.
// Moved from tests/student-signup.spec.js. Behaviour is preserved: same steps, same final assertions.
import { test } from '../../../fixtures/index.js';
import { env, missingEnv } from '../../../config/env.js';
import { registerNewAccount, selectRole } from '../../../flows/registration/registration.flow.js';
import { STUDENT_ROLE, completeGraduateEducation, completeGraduateProfile, submitGraduateRegistration } from '../../../flows/registration/student.js';

test.describe('Student registration', () => {
  test('student signup: graduate creates an account and reaches Home', { tag: '@creates-account' }, async ({ page, newUser }) => {
    const missing = missingEnv('OTP_CODE', 'REGISTER_PASSWORD');
    test.skip(missing.length > 0, `Missing environment variables: ${missing.join(', ')}`);
    // Account creation and Home load can be slow on staging.
    test.setTimeout(120_000);

    const identity = newUser();
    await registerNewAccount(page, env.baseUrl, identity);
    await selectRole(page, STUDENT_ROLE);
    await completeGraduateEducation(page);
    await completeGraduateProfile(page);
    await submitGraduateRegistration(page);
  });
});
