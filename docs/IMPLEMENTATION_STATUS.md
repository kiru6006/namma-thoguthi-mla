# Makkal Connect (மக்கள் இணைப்பு) — Implementation Status & BRD v2.0 Tracker

> **Canonical BRD**: [docs/BRD_v2.0.md](./BRD_v2.0.md) (v2.0 consolidated baseline + Constituency Digital Atlas, Sections 1–24)  
> **Last Updated**: 2026-12-08  
> **Stack**: React 19 + TypeScript + Vite + Tailwind CSS v4 (PWA, 360px mobile-first) · Python FastAPI + PostgreSQL + PostGIS  
> **Live Deployment**: https://kiru6006.github.io/namma-thoguthi-mla/

---

## 1. Work Package Completion Matrix (WP0–WP8)

| Package | BRD v2.0 Scope | Status | Verification / Commit |
|---|---|---|---|
| **Baseline v1.0** (Sec 1–17) | Citizen 2-step intake, zero-login tracking, Tamil voice/AI triage, 35 Pennagaram local bodies, 28 categories, Officials Directory + 1-click Rapid Outreach, Authority Portal + closure evidence gate (`AC-14`), MLA Command 4 charts + CSV/Print, Projects/Funds (`AC-17`), Village 360 + Asset QR, Public Portal (`PUB-01..05`), Admin Audit, 360px Mobile Bottom Nav | **DONE** | `df60ae3`–`88dedba` |
| **WP0** | Canonical `docs/BRD_v2.0.md`, Repository Audit, Migration Plan, `docs/IMPLEMENTATION_STATUS.md` | **DONE** | `edec3f7` |
| **WP1** | Digital Atlas PostGIS SQL migration (`002_digital_atlas.sql`), 32-domain taxonomy, 26 exact Section 18.3 named seed facilities (`SOURCE_LISTED`/`HISTORICAL`/`CANDIDATE`, null unverified coords/hours/contacts), all Section 22 FastAPI endpoints | **DONE** | `edec3f7` |
| **WP2** | Admin CSV Staging Import, Validation (`DIR-06`), Atomic Publish (`DIR-07`), Facility Verification, Public Correction Moderation (`DIR-18`), Tourism Safety Closure Publisher (`DIR-13`) | **DONE** | `3f31bbb` |
| **WP3** | Constituency Digital Atlas UI (bilingual search, 32 category tiles, list/map fallback `DIR-04`, outside-AC referral badge `DIR-03`, Facility Detail Drawer + Moderated Correction form) | **DONE** | `3f31bbb` |
| **WP4** | Facility-linked Complaints (`facility_id` / `asset_id` `DIR-09`), Jurisdiction confirmation (`DIR-10`), Institution 360 (`DIR-12`) | **DONE** | `e4e0107` |
| **WP5** | MLA Service Coverage & Resource Intelligence Dashboard (`DIR-11` explicit `Unknown` denominator handling, verification stacked chart, stewardship action queue) | **DONE** | `e4e0107` |
| **WP6** | Tourism, Forest Safety & River Economy (`DIR-13` active closure override disabling booking, `DIR-14` non-bookable trekking without TN Forest 2018 permit, `DIR-24` no sensitive wildlife coords) | **DONE** | `84c64c0` |
| **WP7** | Agriculture, Local Produce Taxonomy, Dated Market Prices (`DIR-15` stale/synthetic warnings) & Consented SHG/FPO Organisations (`DIR-16`, `DIR-17`) | **DONE** | `84c64c0` |
| **WP8** | Full Regression + `DIR-01`–`DIR-25` Vitest Acceptance Suite (9/9 passing), FastAPI Pytest suite, 360px Mobile Responsive QA, GitHub Pages Auto-Deploy | **DONE** | Final WP8 commit |

---

## 2. QA Evidence Summary
- **Frontend Unit & Acceptance Tests (`vitest run`)**: 3 test suites (`aiTriage.test.ts`, `directory.test.ts`, `atlas.test.ts`) — **9/9 tests passing**.
- **Production Bundle (`tsc -b && vite build`)**: Zero TypeScript errors, zero Vite warnings, lazy code-split chunks across all 13 portal views, 360px mobile bottom tab bar + overflow-safe layout.
- **Backend API (`apps/api/tests/test_api.py`)**: Covers health, geo master, officials directory resolve/outreach, 32 atlas categories, 26 facilities, `DIR-14` trekking non-bookable rule, and `DIR-11` unknown coverage denominator.

---

## 3. Remaining External Data & Production Launch Blockers (Non-Code)

Per BRD v2.0 Sections 17, 18.3, 18.4, and 24.4, these operational dependencies require certified government exports prior to production cutover (never fabricated in code):
1. Certified AC 058 electoral-to-habitation crosswalk (LGD + ECI rolls).
2. Official departmental facility censuses: Schools (UDISE+), Colleges (AISHE/AICTE), Health Facilities (HFR), 192 Taluk Fair Price Shops (TNPDS by FPS code), Anganwadis (ICDS), e-Sevai (TNeGA), SHGs (TNCDW), and FPOs (SFAC/NABARD).
3. Field-verified GPS coordinates, operating hours, and public desk contacts for `SOURCE_LISTED` / `CANDIDATE` facilities.
4. Production credentials & legal/DPDP approvals for WhatsApp Business API, DLT SMS, Agmarknet live price feed, and TN Forest Dept permit verification.
