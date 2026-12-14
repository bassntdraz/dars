// Module 6 — Chat & Communication (TR-CHAT-001 … TR-CHAT-020).
//
// Gives every case that cannot run yet its own report line (Skipped, with the reason) so none is omitted.
// Cases that are Scripted (chat-read.spec.js) are reported by their real tests, not here.
import { test } from '../../../fixtures/index.js';
import { declareUnrunCases } from '../../../registry/trainer/declare.js';

declareUnrunCases(test, 'TR-CHAT', 'Trainer chat: cases that cannot run yet');
