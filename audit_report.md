# UI Skin Audit — STAGE 1+2 CSS Patch (localhost:3000, dark theme)

Audit date: 2026-09-05 · Viewport 1920px · body[data-theme=dark] confirmed · Read-only, no data changed.

## Verdict: PARTIAL

| Item | Status | Evidence |
|---|---|---|
| Dark theme coverage ARKAS/BKU/REKAP/UNDUH/Pengaturan | PASS | body bg rgb(8,15,31); text rgb(229,237,249); each module swaps panel + data-module; no light leak anywhere (0 near-white surfaces on visible panels) |
| Card depth / bevel / shadow | PASS | .sum-card/.table-card/.import-box/.account-menu/.school-chart-panel: radius 12–14px; layered shadow `0 12px 28px rgba(0,0,0,.3)` + inset top `rgba(143,177,230,.1)` highlight + inset bottom `rgba(0,0,0,.2)` |
| Glass translucency (real) | **GAP** | `backdrop-filter: none` on sidebar/topbar/cards/menu — zero blur, zero alpha surfaces. Glass LOOK achieved only via opaque gradient `linear-gradient(145deg,#14213a→#101b30)` + inset highlights |
| Ambient multi-color glow | **GAP** | All page backgrounds are monochrome BLUE radials `rgba(52,103,206,.16)` & `rgba(32,87,190,.2)` over navy linear gradients (hue 217–222 only). No purple/cyan/violet/2nd-hue ambient anywhere |
| Table readability | PASS | Dark zebra rows (16,27,48 / 20,33,58), light text (213–255), white headers w/ bottom border; ARKAS group rows tinted (red/pink); sticky thead; hover rules for `tbody tr`, ARKAS groups |
| Chart (REKAP dashboard) | PASS (structural) | 5 glass metric cards + 3 chart panels: SVG trend chart (419px), 3-bar comparison, donut/legend panel; grid 3×503px fits; no recharts/chartjs/canvas |
| UNDUH | PASS | module=unduh; green/blue gradient action buttons (btn-green/btn-blue), no overflow |
| Pengaturan Akun | PASS | panel w/ 2 password fields + light labels; field focus verified |
| Account dropdown | PASS | .account-menu (12px radius, gradient, inset highlight, deep shadow); items Pengaturan Akun/Tema/Upgrade to Pro/Keluar(red) |
| Hover | PASS (live) | Real hover on topbar icon-btn: color muted rgb(200,213,232)→white; CSS has 40+ dark-scoped hover rules incl. .nav-item, buttons, rows, th |
| Focus | PASS (live) | Focused input: bg brighten 16,27,48→53,68,90, border accent rgb(79,131,232), ring `rgba(79,131,232,.18) 0 0 0 3px`; contenteditable/rekap/doc-editable focus rules present |
| Autofill | PASS (live, narrow) | Chrome-autofilled password field kept dark via `box-shadow inset 0 0 0 1000px rgb(16,27,48)` + `-webkit-text-fill-color: rgb(229,237,249)` — readable. NOTE: no `-webkit-autofill` CSS selector exists (hack is unconditional) |
| No console errors | PASS | 0 JS exceptions, 0 console.error over entire walk (browser_utility errors + console log) |
| No overflow / light leak | PASS | document & body fit 1920; 0 overflow offenders on all 5 views; table-wrap overflow-x auto contains data |

## Remaining gaps (fix targets)
1. **True glass translucency absent** — add `backdrop-filter: blur(...)` + rgba fills on sidebar/topbar/cards/dropdown/modal, or accept opaque-gradient approach as design deviation from reference.
2. **Ambient glow single-hue** — reference skin implies multi-color ambient; only one blue radial per surface exists. Add secondary hue orbs (e.g., violet/cyan at other corners).
3. **Autofill/text-fill** — rely on inline hack; add explicit `input:-webkit-autofill`/`-webkit-text-fill-color` dark rules to future-proof.
4. **Hidden light-theme inputs** — login/"Verifikasi Daftar Sekolah"/period modal fields keep light styling (bg rgb(232,240,254), black text) — invisible in normal use but leak if those overlays open (theme claims "SEMUA TAB").
5. **Visual pixel diff vs reference PNG unverified** — image-analysis service unavailable this session; screenshots provided below for manual/next-stage comparison.

## Screenshots (CDN)
- BKU: https://sc02.alicdn.com/kf/Ad1192aa9cfbc4ee4b20d3005ffc2413dT.png
- ARKAS: https://sc02.alicdn.com/kf/A663bf923fdb94d3fac62f4b727a7cdbfb.png
- REKAP SEMESTER: https://sc02.alicdn.com/kf/Ab6537c26d36748b0ba479146cf644012Q.png
- UNDUH: https://sc02.alicdn.com/kf/Ac27a15ab6ba544e5932645a47b18a19fh.png
- Account dropdown: https://sc02.alicdn.com/kf/A2589ea31f2bc40e5b9a8c93254754bceG.png
- PENGATURAN AKUN: https://sc02.alicdn.com/kf/A91930508f47c4131a39ca7dffb519b0ck.png

Files saved under D:\tes\: audit_shots\*.png (6), audit_data\*.json (6: bku, arkas, arkas_probe, rekap, rekap_probe, unduh_probe), skin_audit.js, skin_probe.js.
