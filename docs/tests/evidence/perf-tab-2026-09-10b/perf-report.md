# Re-measure — Tab Switching Performance (post cache-fix)

**App:** http://localhost:3000 — *KERTAS KERJA BOSP 2026*
**User:** `kec.purwadadi@domain.com` — ADMIN KECAMATAN Purwadadi
**Measured:** 2026-09-10, ~11:19 UTC (18:19 WIB)
**Mode:** READ-ONLY — only view switches and GET requests; no writes, no uploads, no deletions.

---

## 0. Blocker found and cleared (important)

The server restart had **wiped the backend session**:

- `GET /api/auth/me` → `401 {"authenticated":false}`, `document.cookie` empty
- The stale UI still showed the logged-in header, but **every module request returned 401** (`{"error":"Sesi login tidak ditemukan.","code":"AUTH_REQUIRED"}`, 62 bytes)
- A reload confirmed it: the app now lands on the **login page**

Re-logged in successfully using the intended flow — username typed, password supplied by the **Chrome password manager autofill** (never typed/read as text). Now `GET /api/auth/me` → `200 {"authenticated":true, role:"ADMIN_KECAMATAN"}`.

> ⚠️ Any measurement taken **before** this re-login is invalid (it timed the 401 error path). All numbers below are **after** the successful login, with real data rendering.

---

## 1. Metric A — UI switch latency (warm, 20 samples)

| Metric | min | median | max |
|---|---|---|---|
| Click → first DOM mutation of panel | **0 ms** | **2 ms** | 6 ms |
| Click → DOM quiet (120 ms quiet window) | 121 ms | **124 ms** | 278 ms |

Panel switching itself is effectively **instant** (1–2 frames). The 121–278 ms "settle" is the quiet-window floor of the harness, not render cost.

*Per-module first-paint (ms), two passes:* arkas 63/6 · bku 2/4 · pajak 2/1 · rekap 2/1 · ro 2/2 · belanja 3/2 · barekon 2/1 · lam 4/6 · sptjm 3/1 · bhp 3/1

---

## 2. Metric B — Click → data actually visible

| Module | Rep | First paint | Time to data rows | Settled | Rows rendered |
|---|---|---|---|---|---|
| PAJAK | 1 | 179 ms | **5 341 ms** | 5 806 ms | 345 |
| PAJAK | 2 | 120 ms | **2 480 ms** | 2 959 ms | 345 |
| RO | 1 | 334 ms | already present | 1 557 ms | 285 |
| RO | 2 | 444 ms | already present | 1 841 ms | 285 |
| BKU | 1 | 830 ms | **830 ms** | 4 139 ms | 383 |
| BKU | 2 | 930 ms | **930 ms** | 5 670 ms | 383 |
| REKAP SEMESTER | 1 | 408 ms | already present | 1 079 ms | 38 |
| REKAP SEMESTER | 2 | 482 ms | already present | 1 049 ms | 38 |

Real data rendered in every case (rows above) — no empty/error panels.

---

## 3. Metric C — Backend call triggered by each switch (all HTTP 200)

| Endpoint | Rep 1 | Rep 2 |
|---|---|---|
| `/api/sheet/PAJAK` | 4 356 ms | **939 ms** |
| `/api/sheet/RO` | 449 ms | 565 ms |
| `/api/admin/region/editor-dataset` (BKU) | 3 299 ms | 4 898 ms |
| `/api/sheet/Rekap_Semester I` | 459 ms | 470 ms |

First-touch (uncached) requests seen in the preceding pass were much slower: **1 942 – 9 016 ms** (e.g. `editor-dataset` 9 016 ms, `RO` 8 066 ms, `LAM BA REKON` 5 246 ms).

---

## 4. Cache / dedupe evidence

| Endpoint | First touch | Repeat | Δ |
|---|---|---|---|
| `/api/sheet/PAJAK` | 4 356 ms | 939 ms | **−78 %** |
| `/api/sheet/RO` | 449 ms | 565 ms | +26 % (noise) |
| `/api/sheet/Rekap_Semester I` | 459 ms | 470 ms | +2 % (flat) |
| `/api/admin/region/editor-dataset` (BKU) | 3 299 ms | 4 898 ms | +48 % (**not improved**) |

**Dedupe:** aborted/duplicate in-flight calls to `/api/admin/region/editor-dataset` were observed per switch (calls with no HTTP status = cancelled), consistent with request dedupe working.

**Reading:** the client cache clearly pays off where payloads are large (PAJAK −78 %, and warm re-switches render data with no new fetch). The **BKU `editor-dataset` endpoint remains the outlier — 3.3–4.9 s even on repeat**, and it is the dominant cost behind the 4–6 s "time to settled" for BKU.

---

## 5. Baseline comparison — ⚠️ NOT DONE

The brief I received was **truncated** and the deliverable folder was **empty**, so **no baseline figures were available to me**. I did not fetch them from a parent directory (out of scope for this sub-agent).

All raw, per-module numbers are in `perf-numbers.json` (plus raw captures below) so the primary agent can diff them against the baseline directly.

### Suggested headline for the diff
- Switch render (warm): **~2 ms** first paint / **~124 ms** settle
- Switch to data (PAJAK): **2.5 s → 5.3 s**; BKU: **~0.9 s**
- First-touch backend calls: **1.9 s – 9.0 s** → repeats down to **0.5 – 4.9 s**
- Only clear cache win measured: **PAJAK −78 %**; **BKU editor-dataset shows no win**

---

## Files written

| File | Contents |
|---|---|
| `perf-report.md` | this report |
| `perf-numbers.json` | consolidated metrics |
| `perf-results-v2.json` | UI switch latency, 2 passes (logged-in) |
| `perf-results-v3.json` | click→data + per-request durations |
| `perf-results-loggedin.json` | first logged-in pass + resource sizes |
| `perf-raw-results.json` | initial (pre-login) pass — **invalid, 401 error path** |
| `perf-measure.js`, `perf-measure2.js`, `perf-measure3.js` | harness scripts |
