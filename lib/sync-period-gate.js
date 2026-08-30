'use strict';

function periodKey(period) {
  if (!period) return null;
  return `${Number(period.tahun_anggaran)}-S${Number(period.semester)}`;
}

function periodMismatchError(activePeriod, groups) {
  const expected = periodKey(activePeriod);
  const received = [...new Set((Array.isArray(groups) ? groups : []).map(g => `${Number(g.year)}-S${Number(g.semester)}`))];
  const error = new Error(expected
    ? `Periode data (${received.join(', ')}) berbeda dengan periode admin (${expected}).`
    : 'Periode aktif admin belum ditentukan.');
  error.status = expected ? 409 : 428;
  error.code = expected ? 'PERIOD_MISMATCH' : 'ACTIVE_PERIOD_NOT_CONFIGURED';
  error.expectedPeriod = expected;
  error.receivedPeriods = received;
  return error;
}

function assertGroupsMatchActivePeriod(activePeriod, groups) {
  if (!activePeriod) throw periodMismatchError(null, groups);
  const matches = (Array.isArray(groups) ? groups : []).length > 0
    && groups.every(group => Number(group.year) === Number(activePeriod.tahun_anggaran)
      && Number(group.semester) === Number(activePeriod.semester));
  if (!matches) throw periodMismatchError(activePeriod, groups);
  return activePeriod;
}

module.exports = { periodKey, periodMismatchError, assertGroupsMatchActivePeriod };
