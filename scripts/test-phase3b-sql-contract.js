'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
for (const file of ['phase3a-period-dataset.sql', 'phase3b-rpc-fix.sql']) {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', file), 'utf8');
  for (const marker of ['v_legacy_period', 'select nama_periode', 'school_id, periode, periode_id, dataset_id', "if coalesce(trim(v_legacy_period), '') = ''"]) {
    assert.ok(sql.includes(marker), `${file} missing ${marker}`);
  }
}
console.log('Fase 3B SQL legacy-period contract: PASS');
