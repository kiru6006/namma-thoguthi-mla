# Makkal Connect (மக்கள் இணைப்பு) — Implementation Status & BRD v2.0 Tracker

> **Canonical BRD**: [docs/BRD_v2.0.md](./BRD_v2.0.md) (v2.0 consolidated baseline + Constituency Digital Atlas, Sections 1–24)  
> **Last Updated**: 2026-12-08  
> **Stack**: React 19 + TypeScript + Vite + Tailwind CSS v4 (PWA, 360px mobile-first) · Python FastAPI + PostgreSQL + PostGIS  
> **Live Deployment**: https://kiru6006.github.io/namma-thoguthi-mla/

---

## 1. Repository Audit & BRD v2.0 Work Package Plan (Done vs Partial vs Missing)

| Package | BRD v2.0 Scope | Status | Notes / Evidence |
|---|---|---|---|
| **Baseline v1.0** (Sec 1–17) | Citizen 2-step intake, zero-login tracking, Tamil voice/AI triage, 35 Pennagaram local bodies, 28 categories, Officials Directory + Rapid Outreach, Authority Portal + closure evidence gate (`AC-14`), MLA Command 4 charts + CSV/Print, Projects/Funds (`AC-17`), Village 360 + Asset QR, Public Portal (`PUB-01..05`), Admin Audit, 360px Mobile Bottom Nav | **DONE** | Verified in commits `df60ae3`–`88dedba` (5/5 Vitest passing) |
| **WP0** | Canonical `docs/BRD_v2.0.md`, Repository Audit, Migration Plan, `docs/IMPLEMENTATION_STATUS.md` | **IN PROGRESS** | Creating canonical baseline & SQL migration `002_digital_atlas.sql` |
| **WP1** | Digital Atlas schema (23 extension tables), 32-domain taxonomy, 26 official Section 18.3 named seed records (`SOURCE_LISTED` / `HISTORICAL` / `CANDIDATE`, null coords/hours where unverified), FastAPI endpoints (Sec 22) | **IN PROGRESS** | `data/seed/atlas_seed.json` + `apps/api/src/modules/digital_atlas.py` |
| **WP2** | Admin CSV/JSON Staging Import, Validation (`DIR-06`), Atomic Publish (`DIR-07`), Facility Verification, Public Correction Moderation (`DIR-18`) | **PENDING** | Next after WP1 |
| **WP3** | Public Digital Atlas Directory UI (bilingual search, 32 category tiles, list/map fallback `DIR-04`, outside-AC referral badge `DIR-03`, Facility Detail + Correction form) | **PENDING** | Next after WP2 |
| **WP4** | Facility-linked Complaints (`facility_id` / `asset_id` `DIR-09`), Jurisdiction confirmation (`DIR-10`), Institution 360 (`DIR-12`) | **PENDING** | Next after WP3 |
| **WP5** | MLA Service Coverage & Resource Intelligence Dashboard (`DIR-11` unknown denominator handling, validation chart, action queue) | **PENDING** | Next after WP4 |
| **WP6** | Tourism, Forest Safety & River Economy (`DIR-13` closure override, `DIR-14` non-bookable trekking without permit, `DIR-24` no sensitive wildlife coords) | **PENDING** | Next after WP5 |
| **WP7** | Agriculture, Produce & Dated Market Prices (`DIR-15` stale warnings) + Consented SHG/FPO Organisations (`DIR-16`, `DIR-17`) | **PENDING** | Next after WP6 |
| **WP8** | Full Regression + `DIR-01`–`DIR-25` Acceptance Tests (Vitest + Pytest), 360px Mobile QA, GH Pages Deployment | **PENDING** | Final release gate |

---

## 2. Known External Data & Operational Blockers (Non-Code Dependencies)

Per BRD v2.0 Sections 17, 18.3, 18.4, and 24.4, the following require official stakeholder exports before production launch (and are **never fabricated** in code):
1. Certified AC 058 electoral-to-habitation crosswalk (LGD + ECI rolls).
2. Complete facility censuses for Schools (UDISE+), Colleges (AISHE/AICTE), Health Facilities (HFR), Fair Price Shops (192 taluk-level TNPDS records without AC-level census), Anganwadis (ICDS), e-Sevai (TNeGA), and SHGs (TNCDW).
3. Verified GPS coordinates, operating hours, and official public contact numbers for `SOURCE_LISTED` / `CANDIDATE` facilities (kept `null` until field-verified).
4. Live external integrations (WhatsApp Business API, DLT SMS, Agmarknet price feed, Forest Dept trekking permits) remain disabled-by-default adapters.
