// Module 2 — Courses Management (TR-CRS-001 … TR-CRS-064).
//
// No course case can be scripted yet: the Add Course screens need an approved trainer and have not been
// mapped. This spec gives every course case its own report line (Skipped, with the reason) so none is
// ever omitted. Replace a declaration with a real test when its case becomes Scripted or Automated.
import { test } from '../../../fixtures/index.js';
import { declareUnrunCases } from '../../../registry/trainer/declare.js';

declareUnrunCases(test, 'TR-CRS', 'Trainer courses: cases that cannot run yet');
