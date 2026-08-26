(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BospPeriodeResolver = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const MONTHS = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const ROMAN_QUARTERS = ['I', 'II', 'III', 'IV'];
  const ROMAN_SEMESTERS = ['I', 'II'];
  const DATE_RE = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/;

  function clean(value) { return String(value == null ? '' : value).trim(); }

  function parseDate(value) {
    const text = clean(value);
    const m = DATE_RE.exec(text);
    if (!m) return null;
    const day = Number(m[1]), month = Number(m[2]), year = Number(m[3]);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return { day, month, year, date };
  }

  function datesFromRows(rows) {
    const dates = [];
    const invalid = [];
    for (const [index, row] of (Array.isArray(rows) ? rows : []).entries()) {
      const raw = row && row.tanggal;
      if (!clean(raw)) continue;
      const parsed = parseDate(raw);
      if (parsed) dates.push({ ...parsed, rowIndex: index });
      else invalid.push({ rowIndex: index, value: raw });
    }
    return { dates, invalid };
  }

  function resolve(rowsByType = {}) {
    const sources = [];
    for (const type of ['bku', 'bhp']) {
      for (const row of Array.isArray(rowsByType[type]) ? rowsByType[type] : []) sources.push({ ...row, sourceType: type });
    }
    const { dates, invalid } = datesFromRows(sources);
    if (!dates.length) {
      return { valid: false, code: 'PERIOD_DATES_REQUIRED', dates: [], invalid, years: [], triwulan: [], semester: [], status: 'INVALID' };
    }
    const years = [...new Set(dates.map(x => x.year))].sort((a, b) => a - b);
    const months = [...new Set(dates.map(x => x.month))].sort((a, b) => a - b);
    const quarters = [...new Set(months.map(month => Math.floor((month - 1) / 3) + 1))].sort((a, b) => a - b);
    const semesters = [...new Set(months.map(month => month <= 6 ? 1 : 2))].sort((a, b) => a - b);
    const min = dates.reduce((a, b) => a.date < b.date ? a : b);
    const max = dates.reduce((a, b) => a.date > b.date ? a : b);
    const sameYear = years.length === 1;
    const year = sameYear ? years[0] : null;
    const triwulan = quarters.map(q => ROMAN_QUARTERS[q - 1]);
    const semester = semesters.map(s => ROMAN_SEMESTERS[s - 1]);
    const periodKind = quarters.length === 1 ? 'TRIWULAN' : semesters.length === 1 ? 'SEMESTER' : 'TAHUN';
    const periodLabel = !sameYear ? 'Lintas tahun: perlu dipisahkan' : periodKind === 'TRIWULAN'
      ? `Triwulan ${triwulan[0]} ${year}`
      : periodKind === 'SEMESTER'
        ? `Semester ${semester[0]} ${year}`
        : `Tahun Anggaran ${year}`;
    const rangeLabel = sameYear
      ? `${MONTHS[min.month]} s/d ${MONTHS[max.month]} ${year}`
      : `${MONTHS[min.month]} ${min.year} s/d ${MONTHS[max.month]} ${max.year}`;
    return {
      valid: sameYear,
      code: sameYear ? (invalid.length ? 'PERIOD_VALID_WITH_INVALID_DATES' : 'PERIOD_VALID') : 'PERIOD_CROSS_YEAR',
      status: sameYear ? 'VALID' : 'INVALID',
      tahun: year,
      years,
      triwulan,
      triwulanNumbers: quarters,
      semester,
      semesterNumbers: semesters,
      periodKind,
      periodLabel,
      rangeLabel,
      mulai: min.date,
      akhir: max.date,
      mulaiText: `${String(min.day).padStart(2, '0')}-${String(min.month).padStart(2, '0')}-${min.year}`,
      akhirText: `${String(max.day).padStart(2, '0')}-${String(max.month).padStart(2, '0')}-${max.year}`,
      dates,
      invalid
    };
  }

  function legacyInfo(rows) {
    const info = resolve({ bku: rows, bhp: [] });
    if (!info.valid) return { triwulan: 'I', semester: 'I', tahun: new Date().getFullYear(), tgl: new Date(), tglKata: '', mulai: null, akhir: null, period: info };
    return {
      triwulan: info.triwulan[0], semester: info.semester[0], tahun: info.tahun,
      tgl: info.akhir, tglKata: '', mulai: info.mulai, akhir: info.akhir, period: info
    };
  }

  return { MONTHS, parseDate, datesFromRows, resolve, legacyInfo };
});
