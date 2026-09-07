'use strict';

/**
 * Offline golden regression test for the production engine.
 * The fixture is a frozen 2026 baseline; it is intentionally not paired with
 * the 2025 workbook reference because those are different periods.
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { compute } = require('../lib/engine');

const ROOT = path.join(__dirname, '..');
const FIXTURE_DIR = path.join(ROOT, 'docs', 'tests', 'golden', 'fixtures');
const EXPECTED_DIR = path.join(ROOT, 'docs', 'tests', 'golden', 'expected');
const FIXTURES = ['bosp-2026-sample'];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function normalize(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? value : '';
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, normalize(value[key])]));
  }
  const text = String(value).trim();
  if (!text) return '';
  if (/^-?\d+(?:[.,]\d+)?$/.test(text)) {
    const normalized = text.includes(',') && !text.includes('.')
      ? text.replace(',', '.')
      : text.replace(/\./g, '');
    const number = Number(normalized);
    if (Number.isFinite(number)) return number;
  }
  return text.replace(/\s+/g, ' ');
}

function equalNormalized(left, right) {
  return JSON.stringify(normalize(left)) === JSON.stringify(normalize(right));
}

function compare(actual, expected) {
  const diffs = [];
  const actualInfo = actual.info || {};
  for (const [key, expectedValue] of Object.entries(expected.info || {})) {
    const got = normalize(actualInfo[key]);
    const want = normalize(expectedValue);
    if (!equalNormalized(got, want)) diffs.push({ area: 'info', cell: key, expected: want, actual: got });
  }
  for (const [sheet, cells] of Object.entries(expected.cells || {})) {
    const actualSheet = actual.overrides && actual.overrides[sheet] || {};
    for (const [cell, expectedValue] of Object.entries(cells)) {
      const got = normalize(actualSheet[cell]);
      const want = normalize(expectedValue);
      if (!equalNormalized(got, want)) diffs.push({ area: sheet, cell, expected: want, actual: got });
    }
  }
  return diffs;
}

(async () => {
  let failed = 0;
  for (const name of FIXTURES) {
    const fixture = readJson(path.join(FIXTURE_DIR, name + '.json'));
    const expected = readJson(path.join(EXPECTED_DIR, name + '.json'));
    const actual = await compute(fixture.payload, fixture.masterRows);
    const diffs = compare(actual, expected);
    if (diffs.length) {
      failed++;
      console.error(`FAIL ${name}: ${diffs.length} mismatch(es)`);
      for (const diff of diffs) console.error(`  ${diff.area} ${diff.cell}: expected=${JSON.stringify(diff.expected)} actual=${JSON.stringify(diff.actual)}`);
    } else {
      console.log(`PASS ${name}: ${Object.values(expected.cells).reduce((n, cells) => n + Object.keys(cells).length, 0)} cells + ${Object.keys(expected.info || {}).length} info fields`);
    }
  }
  assert.strictEqual(failed, 0, `${failed} golden fixture failed`);
  console.log('Golden tests: PASS');
})().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
