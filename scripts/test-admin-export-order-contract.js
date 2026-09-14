'use strict';

const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const before = source.indexOf('const entries = payloads');
const after = source.indexOf('if (!entries.length)', before);
const block = source.slice(before, after);
if (!block.includes('.sort((a, b) => compareAdminExportSchoolAlphabetical(a.school, b.school))')) {
  throw new Error('Admin export ordering guard missing.');
}

console.log('Admin export alphabetical-order contract: PASS');
