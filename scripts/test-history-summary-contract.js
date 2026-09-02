'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');

assert.ok(server.includes('function historySummaryKey(item, role, schoolMap)'), 'summary key helper exists');
assert.ok(server.includes('SUMMARY|${kind}|${level}|${periodKey}'), 'admin summary group key is category-level');
assert.ok(server.includes("summaryKind: isAdminSummary ? (item.datasetType === 'ARKAS' ? 'ARKAS' : 'KERTAS_KERJA') : null"), 'summary distinguishes ARKAS and Kertas Kerja');
assert.ok(server.includes('syncedSchoolCount'), 'summary returns synced school count');
assert.ok(server.includes('scopeSchoolCount'), 'summary returns scope school count');
assert.ok(server.includes('historySummaryKey(item, scope.user.role'), 'summary detail loads all matching datasets');
assert.ok(server.includes("if (historyGroupId.startsWith('SUMMARY|')) return historySummaryKey(item, historyScope.user.role, schoolMap) === historyGroupId;"), 'viewer summary group loads matching regional rows');
assert.ok(app.includes("<span>${esc(tabs)}</span>") && app.includes("'Update: '") && app.includes("'Terkunci'"), 'summary popup uses compact metadata');
assert.ok(html.includes('type="search" placeholder="Cari nama sekolah / NPSN..."'), 'editor uses manual search input');
assert.ok(app.includes('function resolveRegionalSchoolSearch(value)'), 'manual search resolves school');
assert.ok(app.includes('if (isRekapSearch && typedSearch)'), 'rekap manual search uses selected context');
assert.ok(app.includes('state.viewSearch = null;'), 'rekap search does not filter rows');
assert.ok(app.includes("tr.classList.add('rekap-selected-school')"), 'rekap highlights selected row');

console.log('History summary/manual search contract tests: PASS');
