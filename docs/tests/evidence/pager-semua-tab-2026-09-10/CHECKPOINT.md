# CHECKPOINT (rolling) — Pager Sekolah Verification

Scope: verify school pager presence per tab, no leftover "Menampilkan 0 dari 0 sekolah", no stale previous-tab table, tab switch speed, pager arrows work, zero console errors, screenshots.
App: http://localhost:3000 (KERTAS KERJA BOSP 2026), logged in as ADMIN KECAMATAN Purwadadi (kec.purwadadi@domain.com). Session: tab-vtab-58407901.

## Done
- Login OK (auth/me 200). Dataset: 6 sekolah tersinkron (SD NEGERI CIDANGDEUR/EKABAKTI/KALIMEKAR/KORANJI/... = 6).
- Pager DOM model identified:
  - panel-editor tabs (BKU/BHP/ARKAS) -> #table-footer / #school-page-info / #school-pager (2 arrow button + 1 span number)
  - panel-view tabs (PAJAK/RO/BA REKON/LAM/SPTJM/REKAP/BELANJA) -> #view-table-footer / #view-school-page-info / #view-school-pager
  - leftover text source: #view-page-info = "Menampilkan 0 dari 0 sekolah"
- Point 2 (4-point footer sampling):
  - PAJAK: t0 & t534 & t1521 & t3034 => #table-footer hidden, no footer visible during load; no "0 dari 0 sekolah" ever visible.
  - BA REKON: t0/t517 no footer, t1517/t3031 view-table-footer visible "Menampilkan 1 dari 6 sekolah 1", zero=false.
- Point 3 (BKU->PAJAK): t0/t534/t1521/t3034 content = "PAJAK SD NEGERI CIDANGDEUR Memuat PAJAK…", tableCount 0 => NO BKU table leftover.
- Point 1 + 4 sweep (visit1/visit2, dataAtMs / net dur ms):
  - BKU v1 2301ms (editor-dataset 1790ms cold), v2 598ms (editor-dataset 17ms); arrow2 num1 info "Menampilkan 1 dari 6 sekolah"; rows 383
  - BHP v1 275 (editor-dataset 13), v2 254; arrow2 num1; rows 243
  - PAJAK v1 1732 (sheet PAJAK 832), v2 846 (no net, cached); arrow2 num1; rows 345
  - RO v1 889 (sheet RO 510), v2 896 (523); arrow2 num1; rows 285
  - BA REKON v1 438 (396), v2 441 (402); arrow2 num1; rows 0 (no table/view)
  - LAM BA REKON v1 552 (451), v2 617 (505); arrow2 num1; rows 286
  - SPTJM v1 410 (SPTJM 364), v2 347 (315); arrow2 num1; rows 0
  - REKAP SEMESTER v1 702 (614), v2 617 (535); arrow0 num0; info "Menampilkan 0 dari 0 sekolah" VISIBLE => ZERO-TEXT LEAK
  - REKAP BELANJA v1 641 (562), v2 636 (555); arrow0 num0; info "Menampilkan 0 dari 0 sekolah" VISIBLE => ZERO-TEXT LEAK
  - UNDUH v1 30ms, v2 5ms; NO footer visible => pager absent (expected)
  - ARKAS v1 85, v2 7; footer visible but shows row-pager ("Menampilkan 0 baris"), #school-pager hidden => school pager ABSENT
- Point 5: PAJAK arrow OK (CIDANGDEUR 1/6 -> EKABAKTI 2/6). BA REKON arrow OK (EKABAKTI 2/6 -> KALIMEKAR 3/6). No zero-text.
- Screenshots saved: shots/PAJAK_0s_loading.png, shots/PAJAK_loaded.png, shots/BA_REKON.png

## Remaining
- Screenshots: BKU, BHP, RO, LAM BA REKON, SPTJM, REKAP SEMESTER, REKAP BELANJA, UNDUH, ARKAS (9)
- Precise DOM confirm + screenshot of zero-text leak on REKAP SEMESTER & REKAP BELANJA
- Console errors check
- Write FINDINGS.md

## Notes / caveats
- Vision image analysis unavailable in this session; screenshots saved as evidence but not visually verified.
- ARKAS pager: 3 buttons belong to row pager (#pager), school pager hidden.
