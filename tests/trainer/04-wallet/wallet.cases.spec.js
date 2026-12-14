// Module 4 — Wallet & Financial (TR-WAL-001 … TR-WAL-079).
//
// Gives every case that cannot run yet its own report line (Skipped, with the reason) so none is omitted.
// Cases that are Scripted (wallet-access.spec.js) are reported by their real tests, not here.
import { test } from '../../../fixtures/index.js';
import { declareUnrunCases } from '../../../registry/trainer/declare.js';

declareUnrunCases(test, 'TR-WAL', 'Trainer wallet: cases that cannot run yet');
