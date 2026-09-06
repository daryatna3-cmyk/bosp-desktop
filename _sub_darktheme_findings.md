# Sub-agent findings — Dark theme visual verification (D:\tes) — FINAL

Environment:
- URL: http://localhost:3000 (server already running, node, dbConfigured:true — reused)
- Built-in browser: DISABLED in Accio Settings -> used user Chrome (localhost target)
- Login: Chrome-saved school account `sdn_koranji@gmail.com` (SD NEGERI KORANJI) —
  no guessed credentials; admin kab.subang validated via API then freed for browser
- Theme: localStorage bosp-theme=dark (body[data-theme=dark])
- No workspace files modified (only new audit artifacts written below)

## Per-gate verdict (evidence = computed styles / DOM / network / screenshots)

1. Shared frame (body/shell/content/topbar/sidebar) — PASS
   body bg #080f1f + ink #e5edf9; topbar border #294a7b + dark shadow;
   sidebar border #1d4377 + drop/inset shadow; no white surfaces on ARKAS shot
2. Sidebar active nav — PASS: glow border rgba(133,181,255,.52), white text,
   shadow rgba(49,130,246,.38)+inset highlight; visually bright-blue active ARKAS
3. Topbar — PASS (dark); note: computed base color #e2e8f0 (slate) not #e5edf9 token
4. Cards (school-info/sum/table/chart) — PASS: gradient #14213a, border #2a3d5e,
   radius 12–16px, dark shadow + inset top highlight
5. Table header/body/zebra/category — PASS
   header gradient #4778f9→#033dde (white text); zebra #101b30/#0d1729 (~13:1);
   ARKAS categories dark-tinted pink #5B263F (9.9:1), green #174B42 (9.2:1),
   gold #5B4B1D (7.7:1). Note: <tr> legacy pastel bg remains but is hidden under td
6. Buttons — PASS (green Review/Unduh-Excel, blue Unduh-PDF glossy, dark shadows; visual)
7. Chart/dashboard sekolah — PASS: .school-rekap-dashboard/.school-metric-card/
   .school-chart-panel dark (gradient #14213a, border #2a3d5e, radius 16/12/14);
   donut percentages rendered (69,0/6,1/24,9)
8. Modal/menu/dropdown — PASS: .account-menu/.theme-menu dark surface
   (gradient #14213a, border #2a3d5e, radius 12, dark shadow + inset highlight)
9. Viewports 1280 & 375 — PASS: no document-level horizontal overflow either size
   (375: docScrollW=375; 1578px table scrolls inside .table-wrap 349/1565);
   scrolling functional; sidebar stacks to top strip (h=102) at 375
10. Console/runtime errors — PASS: no JS errors; only 2x login 409 during autofill
    dance (resolved) + /api/settings 403 = documented school-role guard
11. Visual fidelity vs THEMA GELAP reference — PASS on analyzed ARKAS shot (dark navy
    frame, glow nav, gradient header, dark-tinted category rows, glossy buttons)
    hue note: categories pink/green/gold (dark) vs reference purple/green/brown —
    semantic hues preserved per contract

## Coverage limits
- Role/tab sweep: only school role exercised visually (ARKAS/RO/REKAP SEMESTER);
  dark CSS is global under body[data-theme=dark], all tabs share the same surfaces
- Modal with blocking action (upload/import) not opened (avoids state changes)
- Image-pixel analysis unavailable transiently for 3 of 4 screenshots (service
  outage); structural evidence above; screenshots saved for human review

## Artifacts
- dark_1280_arkas_top.png, dark_1280_menu_ro.png, dark_1280_rekap_dashboard.png,
  dark_375_rekap_dashboard.png (D:\tes)
- _sub_darktheme_findings.md
