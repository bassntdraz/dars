// TR-REG-001 — trainer registration with valid data.
// Moved from tests/trainer-signup.spec.js. Behaviour is preserved: same steps, same final assertions.
import { test } from '../../../fixtures/index.js';
import { env, missingEnv } from '../../../config/env.js';
import { registerNewAccount } from '../../../flows/registration/registration.flow.js';
import { selectRole } from '../../../flows/registration/registration.flow.js';
import { TRAINER_ROLE, completeTrainerProfile, uploadTrainerDocuments, submitTrainerRegistration } from '../../../flows/registration/trainer.js';

test.describe('Trainer registration and activation', () => {
  test('TR-REG-001 | Verify trainer registration with valid data', { tag: '@creates-account' }, async ({ page, newUser }) => {
    const missing = missingEnv('OTP_CODE', 'REGISTER_PASSWORD');
    test.skip(missing.length > 0, `Missing environment variables: ${missing.join(', ')}`);

    const identity = newUser();
    await registerNewAccount(page, env.baseUrl, identity);
    await selectRole(page, TRAINER_ROLE);
    await completeTrainerProfile(page);
    await uploadTrainerDocuments(page);
    await submitTrainerRegistration(page);
  });
});
