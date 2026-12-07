# Namma Thoguthi MLA (நம்ம தொகுதி MLA) — Implementation Status & BRD v3.0 Tracker

> **Canonical BRD**: [docs/BRD.md](./BRD.md) (v3.0 Dharmapuri 5-AC District Override + Retained v2.0 Digital Atlas + v1.0 Baseline)  
> **Companion Seed Data**: [Dharmapuri_Panchayat_Master_v3.0.json](./Dharmapuri_Panchayat_Master_v3.0.json) · [Dharmapuri_Panchayat_Master_v3.0.csv](./Dharmapuri_Panchayat_Master_v3.0.csv)  
> **Last Updated**: 2026-12-08  
> **Live Deployment**: https://kiru6006.github.io/namma-thoguthi-mla/

---

## 1. Consolidated Implementation Matrix (v1.0 + v2.0 + v3.0 District Upgrade)

| Phase / Package | Scope & Requirements | Status | Notes / Evidence |
|---|---|---|---|
| **BRD v1.0** (Sec 1–17) | Citizen 2-step intake, zero-login tracking, Tamil voice/AI triage, 28 categories, Officials Directory + 1-click Rapid Outreach, Authority Portal + closure evidence gate (`AC-14`), MLA 4 charts + CSV/Print, Projects/Funds (`AC-17`), Village 360 + Asset QR, Public Portal (`PUB-01..05`), 360px Mobile Bottom Nav | **DONE** | Preserved with full backward compatibility |
| **BRD v2.0** (Sec 18–24, WP0–WP8) | Constituency Digital Atlas (32 domains, 26 exact Sec 18.3 seed facilities), `DIR-04` map guard, moderated corrections (`DIR-18`), staged CSV import, Resource Intelligence (`DIR-11` Unknown denominator), Institution 360 (`DIR-12`), Tourism Safety (`DIR-13`/`14`/`24`), Livelihood/SHG (`DIR-15`/`16`/`17`) | **DONE** | 9/9 Vitest passing |
| **v3-P1** (Sec 25, 28, 29) | PostGIS v3 migration (`003_district_v3.sql`), import all **251 Dharmapuri Panchayat source rows** into staging (preserving 177–251 spellings & duplicate `Pulikal`), FastAPI `/api/me/contexts`, `/api/geo/*`, `/api/dashboard` with server-side RBAC 403 enforcement (`RBAC-01`) | **IN PROGRESS** | Implementing now |
| **v3-P2** (Sec 27) | Top-right **Role & Constituency Selector** (`057` Palacode, `058` Pennagaram, `059` Dharmapuri, `060` Pappireddipatti, `061` Harur SC, `ALL` District Aggregate), strict MLA single-AC lock, context-switch filter/cache reset (`RBAC-03`) | **PENDING** | Next after v3-P1 |
| **v3-P3** (Sec 26, 28) | Cascading **District → AC → Rural (10 Blocks / 251 GPs) / Urban (2 Municipalities + 9 Town Panchayats) → Habitation/Ward** selector, alias & Tamil search (`GEO-08`), **District Location Review Queue** for unmapped/candidate-only complaints (`GEO-05`, `GEO-06`), Duplicate `Pulikal` Admin review (`GEO-02`), dynamic AC refresh across all dashboards | **PENDING** | Next after v3-P2 |
| **v3-P4** (Sec 30) | Automated acceptance tests (`GEO-01`–`GEO-08`, `RBAC-01`–`RBAC-04`, `REG-01`–`REG-02`), full regression verification, GitHub Pages production deploy | **PENDING** | Final v3.0 release gate |

---

## 2. Blocked / External Official Data Dependencies (Never Fabricated)

| Blocker | Status | Reason |
|---|---|---|
| **Official TNRD / ECI AC-to-Panchayat Crosswalk** | **BLOCKED (External Data)** | All 251 rows are staged with `verified_ac_code = null` and `lgd_code = null`. Candidate `057`/`058` hints never grant access or route cases (`GEO-06`). Production verified AC filters await official crosswalk import & reviewer sign-off. |
| **Duplicate `Pulikal` (Karimangalam rows 125–126)** | **BLOCKED (Admin Review)** | Preserved in staging and flagged in Admin Review Queue; never auto-deduplicated (`GEO-02`). |
| **Urban Ward Master (2 Municipalities + 9 TPs)** | **PARTIAL (Candidate Seed)** | 2 Municipalities & 9 Town Panchayats seeded as candidate urban local bodies; official ward boundaries require LGD/ULB export (`GEO-07`). |
| **Complete Facility Censuses (UDISE+, HFR, 192 TNPDS FPS, TNCDW SHG)** | **BLOCKED (External Data)** | Awaiting official exports per BRD v2.0 Section 18.4. |
