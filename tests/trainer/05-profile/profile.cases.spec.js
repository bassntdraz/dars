// Module 5 — Profile & Account (TR-PRO-001 … TR-PRO-044).
//
// Gives every case that cannot run yet its own report line (Skipped, with the reason) so none is omitted.
// Cases that are Scripted (profile-access.spec.js) are reported by their real tests, not here.
import { test } from '../../../fixtures/index.js';
import { declareUnrunCases } from '../../../registry/trainer/declare.js';

declareUnrunCases(test, 'TR-PRO', 'Trainer profile and account: cases that cannot run yet');
