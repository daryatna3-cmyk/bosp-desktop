'use strict';

const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

const checks = [
  ['NEXT-01 admin boot state', "installAdminBootState();", "releaseAdminBootState();", 'Menyiapkan ruang admin'],
  ['NEXT-02 sidebar labels', 'function applySidebarTooltips()', 'setAttribute(\'aria-label\', label)', 'button.dataset.tooltip = label'],
  ['NEXT-03 sidebar settings overflow guard', '.sidebar-settings .nav-item{overflow:visible;font-size:0;gap:0}', 'nav-item[data-tooltip]::after'],
  ['NEXT-04 narrow toolbar guard', '#editor-import-slot,#editor-regional-school-select,#view-search,#regional-school-select,#btn-print-document{max-width:100%;min-width:0', '.viewer-title-row .search-input{flex:1 1 180px;width:auto}', '} @media (max-width: 600px)', '#editor-import-slot,#view-search,#regional-school-select,#btn-print-document{width:100%;flex-basis:100%}'],
  ['NEXT-05 module persistence and viewer fallback', 'const LAST_MODULE_KEY =', 'saveLastModule(state.currentUser, mod);', "if ($('#view-title')?.textContent.trim() === 'Sheet') $('#view-title').textContent = 'Viewer';", "allowedInitialModule = savedModule === 'arkas' && state.currentUser?.role === 'ADMIN_KABUPATEN' ? 'bku' : savedModule"],
  ['NEXT-06 regional school request cache', 'regionalSchoolsRequest: null', 'regionalSchoolsLoaded: false', 'if (state.regionalSchoolsLoaded) return state.regionalSyncedSchools;', "fetch('/api/admin/region/editor-schools')"]
];

for (const [label, ...needles] of checks) {
  for (const needle of needles) {
    if (!source.includes(needle)) throw new Error(`${label}: missing ${needle}`);
  }
}

console.log('NEXT-01..NEXT-06 admin UI contract: PASS');
