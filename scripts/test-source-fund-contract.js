'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const regional = fs.readFileSync(path.join(__dirname, '..', 'lib', 'regional-upload-contract.js'), 'utf8');
const supabase = fs.readFileSync(path.join(__dirname, '..', 'lib', 'supabase.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

assert.ok(server.includes('function canonicalSourceFund(meta = {}, metadata = {})'), 'canonical source fund helper exists');
assert.ok(server.includes('sumber_dana: canonicalSourceFund(payload.meta || {}, payload.metadata || {})'), 'school persistence stores source fund metadata');
assert.ok(server.includes('sumber_dana: canonicalSourceFund(body.meta || {}, body.metadata || {})'), 'sync payload preserves source fund metadata');
assert.ok(server.includes('sumber_dana: canonicalSourceFund({ sumberDana: group.sumberDana }, {})'), 'regional persistence stores source fund metadata');
assert.ok(regional.includes('sumberDana: clean(item.result.meta && (item.result.meta.sumberDana || item.result.meta.sumber_dana)) || null'), 'regional parser group carries source fund');
assert.ok(server.includes('sumberDana: canonicalSourceFund({}, stored.metadata || {})'), 'regional payload maps stored metadata to meta');
assert.ok(server.includes('sumberDana: canonicalSourceFund(payload.meta || {}, payload.metadata || {})'), 'school payload maps stored metadata to meta');
assert.ok(app.includes('state.meta.sumberDana ||'), 'UI reads canonical source fund metadata');
assert.ok(supabase.includes('metadata: row.metadata || {}'), 'dataset metadata is returned');
console.log('Source fund metadata contract tests: PASS');
