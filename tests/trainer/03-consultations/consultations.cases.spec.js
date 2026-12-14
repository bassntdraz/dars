// Module 3 — Consultations (TR-CON-001 … TR-CON-072).
//
// Gives every case that cannot run yet its own report line (Skipped, with the reason) so none is omitted.
// Cases that are scripted (consultations-access.spec.js) are skipped by declareUnrunCases.
import { test } from '../../../fixtures/index.js';
import { declareUnrunCases } from '../../../registry/trainer/declare.js';

declareUnrunCases(test, 'TR-CON', 'Trainer consultations: cases that cannot run yet');
