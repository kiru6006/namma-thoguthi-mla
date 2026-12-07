# Makkal Connect (மக்கள் இணைப்பு) — Master Implementation Plan & AI-SDLC

> **Project**: Pennagaram MLA Digital Governance & Constituency Intelligence Platform  
> **Scope**: Pilot in Pennagaram (AC 058) → Dharmapuri District (5 ACs) → Tamil Nadu (234 ACs)  
> **Initial Platform**: Web Application + Progressive Web App (PWA) using **React 19** (TypeScript, Vite, Tailwind CSS, shadcn/ui)  
> **Backend & Data**: Python FastAPI (Modular Monolith), PostgreSQL + PostGIS + pgvector, Redis, MinIO/S3, LangGraph  
> **Key Capability Highlight**: Full **Government Officials Contact Directory & Rapid Outreach Engine** enabling the MLA and MLA Office staff to locate the exact responsible officer across any TN government department/jurisdiction and dispatch messages (WhatsApp, SMS, Call, Official Referral Letter) in seconds.

---

## 1. Executive Approach & Multi-Discipline Expert Strategy

Building a civic governance platform for rural and semi-urban Tamil Nadu fails when treated as a generic CRUD ticketing tool. The architecture and delivery plan below synthesizes best practices from seven engineering and domain disciplines:

| Discipline | Core Architectural Mandate |
|---|---|
| **Product & Civic UX** | **Tamil-first, <60s complaint submission**, zero-login citizen access (reference + private tracking code), assisted submission for MLA office staff, and a 2-minute Executive Command Centre for the MLA. |
| **Enterprise & Backend Architecture** | **Modular Monolith (FastAPI)** with strict domain boundaries (`geo`, `directory`, `grievances`, `outreach`, `projects`, `finance`, `schemes`, `ai`, `audit`) so the team moves at startup speed while retaining clean extraction seams for statewide scale. |
| **Frontend & Mobile Readiness** | **React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui** packaged as an **offline-capable PWA** (Service Worker + IndexedDB sync queue) for field coordinators in low-connectivity rural pockets of Pennagaram/Eriyur. No Angular. |
| **GIS & Master Data Engineering** | **Dual-hierarchy geography**: strict separation between Electoral units (`Constituency → Polling Booth`) and Administrative units (`District → Taluk → Firka → Revenue Village` & `Block → Village Panchayat → Habitation`), anchored on official **LGD (Local Government Directory)** codes. |
| **GovTech Operations (Officials Directory)** | **Incumbency-aware Officials Contact Directory** covering all 27+ TN departments mapped to exact jurisdictions, paired with a **1-Click Rapid Outreach Engine** (Call, WhatsApp, SMS, Official Referral PDF) and full communication audit trail. |
| **AI / ML Engineering** | **Human-in-the-loop (HITL) LangGraph workflows** for Tamil voice-to-text, bilingual translation, classification, duplicate clustering, and grounded "Ask Your Constituency AI" (strictly citing DB records/IDs — zero hallucinated claims). |
| **Security & DPDP Compliance** | **DPDP Act compliant**: data minimization (no Aadhaar/caste/political profiling), PII redaction on public views, RBAC + geographic tenant scoping (`constituency_id`), mandatory MFA for staff, and append-only immutable audit logs. |

---

## 2. Technology Stack Confirmation

All stack choices preserve `mla-BRD.md` verbatim, with **React 19** locked as the web frontend framework:

| Layer | Technology | Rationale |
|---|---|---|
| **Web Frontend** | **React 19**, TypeScript 5.x, Vite 6, React Router v7 | Modern concurrent rendering, fast builds, strong TypeScript ecosystem, zero Angular overhead. |
| **UI & Design System** | Tailwind CSS v4, shadcn/ui (Radix), Lucide Icons, Recharts / ECharts | Accessible, lightweight, Tamil typography support (`Noto Sans Tamil`), dark/high-contrast readiness. |
| **Mobile & Offline** | Vite PWA (`vite-plugin-pwa`), Workbox, Dexie.js (IndexedDB) | Instant rural installability on low-end Android phones without Play Store friction; offline field capture. |
| **State & Data Fetching** | TanStack Query v5, Zustand, React Hook Form + Zod | Optimistic updates, offline mutation queueing, type-safe form validation. |
| **i18n** | `i18next` + `react-i18next` (`ta-IN` default, `en-IN` toggle) | Native Tamil-first UI with instant bilingual switching. |
| **Backend API** | Python 3.12+, **FastAPI**, Pydantic v2 | Async high performance, native Python AI/ML ecosystem, auto-generated OpenAPI 3.1 schemas. |
| **Database & GIS** | **PostgreSQL 16 + PostGIS + pgvector** | Single battle-tested ACID store for relational data, spatial maps/boundaries, and vector embeddings. |
| **ORM & Migrations** | **SQLAlchemy 2.0 (async)** + Alembic | Type-safe models, clean schema versioning. |
| **Background Jobs & Cache** | **Redis 7** + ARQ / Celery worker queue | Async AI processing, WhatsApp/SMS dispatch, SLA timers, escalation checks, PDF generation. |
| **Object Storage** | **MinIO** (local/dev) → **S3-compatible** (prod) | Photos, voice notes, sanction orders, inspection evidence, before/after galleries. |
| **Maps** | **Leaflet** + OpenStreetMap + GeoJSON LGD boundaries | Zero licensing cost, village/panchayat heatmaps, GPS pin drop. |
| **Auth & Security** | Mobile OTP (MSG91/DLT), JWT (RS256 + refresh rotation), Staff MFA (TOTP) | Frictionless citizen pilot; hardened staff/officer access. |
| **Messaging & Outreach** | WhatsApp Business API (Gupshup/Meta Cloud), DLT SMS (MSG91), SMTP/SES | Rapid MLA-to-Official messaging + citizen ticket notifications. |
| **AI & Speech** | **Whisper / AI4Bharat IndicConformer** (Tamil STT), **IndicTrans2** (TA↔EN), **LangGraph**, Configurable LLM (Gemini / OpenAI / local Ollama) | Best-in-class Tamil dialect accuracy, vendor-neutral LLM routing. |
| **Reporting** | SQL materialized views + **WeasyPrint** (Tamil-capable HTML→PDF) | Official MLA referral letters, weekly/monthly/annual constituency reports. |
| **Testing** | **Pytest** (backend), **Vitest** (React unit), **Playwright** (E2E) | Automated regression coverage across bilingual flows. |
| **Observability & CI/CD** | **OpenTelemetry** (traces/metrics/logs), Prometheus/Grafana, **GitHub Actions**, Docker Compose | Full visibility from day one; low-ops pilot deployment. |

---

## 3. Core Strategic Addition: Government Officials Contact Directory & Rapid Outreach

To directly fulfill the operational requirement that the MLA and MLA Office staff can **immediately contact any responsible government official across all departments and pass a message to get issues resolved**, this capability is promoted to a **Phase 1/2 foundational module** (not an afterthought):

1. **Comprehensive Multi-Department Directory**:
   - Pre-seeded from Dharmapuri District Contact Directory (`dharmapuri.nic.in/directory`) and department rosters across all **27+ departments** (Collectorate, Revenue, DRDA/Rural Dev, TWAD, TANGEDCO, Highways, PWD/WRD, Health/PHC, Education, Police, Agriculture, Animal Husbandry, Civil Supplies, Social Welfare/ICDS, Forest, TNSTC, TNPCB, Disaster Management, Telecom, Town Panchayats).
   - Stores **Seat/Post (`office_posts`)** separately from **Person (`officers`)** via `officer_incumbency` — when a BDO, Tahsildar, or AE is transferred, updating the incumbent preserves historical referral trails while routing new outreach to the current officer.
2. **Jurisdiction-Aware Auto-Lookup**:
   - Opening any Complaint, Village 360, or Project automatically displays the **Primary Officer**, **Supervisory Officer (Block/Taluk)**, and **Escalation Authority (District/Collector)** matched by `(department_id, jurisdiction_level, lgd_code)`.
3. **Rapid "Pass the Message" Action Bar (<10 seconds)**:
   - Global `Cmd+K` / Quick Search by village, department, designation, or officer name.
   - **1-Click Call** (`tel:` deep link + post-call outcome logger).
   - **1-Click WhatsApp** (pre-filled bilingual Tamil/English message with Complaint ID, village, problem summary, affected households, GPS/photo link, and MLA Office signature — via WhatsApp Business API or `wa.me` fallback).
   - **1-Click SMS** (DLT-approved short alert for low-data rural officers).
   - **1-Click Official Referral Letter** (auto-generated PDF on MLA letterhead with reference number, emailed/WhatsApped to the officer).
4. **Accountability & Communication Ledger**:
   - Every call, WhatsApp, SMS, or letter is logged in `official_outreach_logs` with timestamp, sender, recipient, channel, message snapshot, officer reply/commitment date, and automatic follow-up reminder.
   - **Strict Privacy Boundary**: Direct mobile/CUG numbers are visible **only** to authenticated MLA / MLA Office / Coordinator / Authorized Authority roles (audited on access). Citizens only see public emergency helplines and office landlines.

---

## 4. Phased Implementation Roadmap (5-Week MVP → 17-Week Full Pilot)

```mermaid
gantt
    title Makkal Connect — 17-Week Implementation Roadmap
    dateFormat  YYYY-MM-DD
    axisFormat  W%W
    section MVP Core (5 Weeks)
    Phase 0: Geo Master + Officials Directory Seed   :p0, 2026-01-05, 1w
    Phase 1: Citizen Portal (Tamil PWA) + Intake     :p1, after p0, 2w
    Phase 2: MLA Command Centre + Rapid Outreach     :p2, after p1, 2w
    section Pilot Expansion (12 Weeks)
    Phase 3: Authority Portal + SLA & Escalations    :p3, after p2, 2w
    Phase 4: Tamil Voice AI + Triage + Duplicates    :p4, after p3, 2w
    Phase 5: Projects + Funds + Govt Schemes         :p5, after p4, 3w
    Phase 6: Village 360 + Assets + Ask AI Briefing  :p6, after p5, 3w
    Phase 7: Offline PWA + Security Audit + Pilot    :p7, after p6, 2w
```

### Phase 0: Foundations, Geographic Master Data & Officials Seed (Week 1)
- Monorepo setup (`apps/web`, `apps/api`, `packages/shared-types`, `infra/docker`).
- PostgreSQL 16 + PostGIS + pgvector + Redis + MinIO via Docker Compose.
- ETL import scripts for **LGD codes**, Dharmapuri 7 Taluks, 5 Constituencies, 10 Blocks, 251 Panchayats, Pennagaram (23 GPs) + Eriyur (10 GPs) + Pennagaram/Papparapatti Town Panchayats + habitations.
- Seed **27 complaint categories**, routing rules, and initial **Pennagaram/Dharmapuri Government Officials Contact Directory** CSV/JSON importer.
- **Exit Gate**: Verified cascading location API + searchable officials directory returning accurate primary/escalation officers for every Pennagaram panchayat.

### Phase 1: Citizen Portal & Tamil-First Intake (Weeks 2–3)
- React 19 + Tailwind + shadcn/ui Tamil-first (`ta-IN` / `en-IN`) responsive web app.
- Zero-login Complaint Submission (<60s): cascading location + map pin, category, text/photo/document upload, optional mobile/GPS, confidential toggle.
- Unique Reference ID (`PN-058-2026-XXXXXX`) + private tracking code + Public Tracking view.
- Citizen Home tiles: Submit, Track, Emergency Contacts (public helplines), MLA Office Info.
- **Exit Gate**: End-to-end complaint submission + tracking in Tamil and English passing Playwright mobile-viewport tests.

### Phase 2: MLA Command Centre & Officials Rapid Outreach (Weeks 4–5) — **MVP MILESTONE**
- Staff authentication (Mobile OTP + JWT + TOTP MFA) & RBAC with `constituency_id` scoping.
- **Executive Smartboard**: KPI cards, department breakdown, trend chart, critical/overdue queue.
- **Complaint 360**: Full timeline, verification, duplicate linking, status transitions, assisted submission.
- **Government Officials Directory UI**: Filterable by department, block, taluk, panchayat; global `Cmd+K` quick-find; incumbency management.
- **Rapid Outreach Engine**: 1-click Call, WhatsApp, SMS, Official Referral PDF dispatch from Complaint 360 or Directory + `official_outreach_logs` + follow-up reminders.
- **Exit Gate**: Functional 5-week MVP ready for internal MLA Office dry run in Pennagaram.

### Phase 3: Authority Portal, SLA Engine & Escalations (Weeks 6–7)
- Authority Portal for BDOs, Tahsildars, Department Nodal Officers, Panchayat Secretaries, Field Officers.
- Referral acceptance / jurisdiction transfer workflow (explicitly distinguishing MLA recommendation vs Department acceptance).
- Inspection reports, before/after photographic evidence, resolution verification, citizen feedback & reopen flow.
- Automated SLA timers (P0–P4) & Escalation Centre via Redis worker.

### Phase 4: AI Governance Intelligence — Voice, Triage & Duplicates (Weeks 8–9)
- Tamil Voice Complaint pipeline (browser audio capture → Whisper/AI4Bharat STT → citizen transcript confirmation).
- Bilingual Translation Agent (IndicTrans2) + Classification, Severity, Location, and Department Routing Agents via **LangGraph**.
- Semantic Duplicate Detection using `pgvector` embeddings + geographic radius (`PostGIS`).
- Privacy Agent (PII detection/redaction for public portal).

### Phase 5: Development Works, Fund Monitoring & Government Schemes (Weeks 10–12)
- Complaint-to-Project conversion (`PN-WATER-001`), milestone tracking, interdepartmental dependency blockers.
- Fund 360 ledger across 13 funding sources (MLACDS, MPLADS, JJM, MGNREGS, PMAY-G, etc.): Sanction → Release → Expenditure traceability + Financial Intelligence Anomaly Alerts (review-only, non-accusatory).
- Government Schemes module (Tamil/English profiles, eligibility, GOs, reviewer approval workflow).
- Public Transparency Portal (completed/ongoing works, before/after gallery, MLA appointments).

### Phase 6: Village 360, Public Asset Register & Ask Constituency AI (Weeks 13–15)
- **Village 360 & Panchayat 360**: Unified digital profile (population, water, roads, schools, PHCs, open complaints, funds, infrastructure gaps).
- **Public Asset Register** + Asset QR codes for field maintenance reporting.
- **Ask Your Constituency AI** (bilingual Tamil/English RAG + guarded Text-to-SQL citing exact complaint/project IDs) + **Daily AI Executive Briefing**.
- Gram Sabha tracking, MLA Commitments register, Assembly Matters, Report Centre (PDF exports).

### Phase 7: Offline PWA, Security Hardening & Pilot Launch (Weeks 16–17)
- Offline-first PWA sync queue for field coordinators (Dexie.js + background sync).
- Penetration testing, DPDP Act compliance audit, load testing (Locust/k6), rate limiting, malware scanning on uploads.
- Data validation with Pennagaram stakeholders, officer onboarding, and production pilot launch.

---

## 5. AI-Augmented SDLC (AI-SDLC) Framework

To deliver a 17-week enterprise governance platform with a lean, high-velocity team without sacrificing quality, security, or Tamil linguistic accuracy, every phase follows a structured **6-Stage AI-SDLC**:

```mermaid
flowchart LR
    S1["1. Spec & Domain<br/>Modeling"] --> S2["2. AI-Assisted<br/>Implementation"]
    S2 --> S3["3. Automated<br/>Verification & Evals"]
    S3 --> S4["4. Security & DPDP<br/>Policy Gates"]
    S4 --> S5["5. Staged Release<br/>& Observability"]
    S5 --> S6["6. Field Feedback<br/>& Prompt/Model Ops"]
    S6 --> S1
```

### Stage 1: Spec-Driven Development (SDD)
- **Single Source of Truth**: Every feature begins as a compact Markdown spec + OpenAPI 3.1 contract + SQLAlchemy schema diff before any UI or endpoint code is generated.
- **Contract-First Generation**: FastAPI Pydantic schemas auto-export `openapi.json` → `openapi-typescript` generates React 19 TypeScript API clients and Zod validators automatically, eliminating frontend/backend drift.

### Stage 2: AI-Assisted Implementation & Code Standards
- **Scoped Agent Workflows**: AI coding assistants operate strictly per bounded module (e.g., `modules/directory`, `modules/grievances`) using repository rules (`AGENTS.md` / architecture decision records).
- **Parallelizable Vertical Slices**: Each slice includes Migration + Service + Router + Pytest + React 19 View + Playwright test.
- **Zero Slop / Bilingual Enforcement**: No hardcoded UI strings allowed — ESLint custom rule enforces `t('...')` i18n keys for every user-facing string, with AI-assisted Tamil localization reviewed by a native Tamil speaker.

### Stage 3: Automated Verification & AI Eval Harness
1. **Deterministic Software Testing Pyramid**:
   - **Unit**: Pytest (domain logic, RBAC, SLA calculators, state transitions) + Vitest (React 19 hooks, forms, offline queue).
   - **Integration**: Testcontainers (real PostgreSQL + PostGIS + pgvector + Redis) verifying spatial queries and multi-tenant isolation.
   - **E2E**: Playwright tests in both `ta-IN` and `en-IN` locales on mobile (375px) and desktop viewports.
2. **AI Agent Evaluation Suite (Golden Dataset)**:
   - Curated **200+ real/synthetic Tamil & Tanglish rural complaint test cases** (covering Dharmapuri/Pennagaram dialect, voice audio samples, ambiguous road/water jurisdiction cases, and adversarial prompt-injection attempts).
   - **CI Eval Metrics (Blocking Gates)**:
     - Tamil STT Word Error Rate (WER) ≤ 15% on rural dialect test set.
     - Category Classification F1 ≥ 0.88.
     - Jurisdiction/Department Routing Top-1 Accuracy ≥ 0.90 (never auto-assigns without confidence threshold + human review).
     - Ask Constituency AI **Citation Grounding = 100%** (zero uncited claims; automated faithfulness check).
     - Privacy Agent PII Leak Rate = **0%** on public redaction tests.

### Stage 4: Security, Privacy & Governance Gates (CI/CD)
- **SAST & Dependency Scanning**: Ruff + Bandit (Python), ESLint Security + `npm audit` (React), Trivy (Docker images), Gitleaks (secret scanning).
- **DPDP Guardrails**: Automated schema linter blocks prohibited columns (`aadhaar`, `caste`, `religion`, `party_affiliation`) from ever entering migrations.
- **RBAC Matrix Tests**: Automated test suite asserts every API endpoint against all 14 roles (ensuring Citizens/Guests can never access officer mobile numbers or confidential complaints).

### Stage 5: Deployment, Observability & FinOps
- **Environments**: `local` (Docker Compose) → `staging` (synthetic Pennagaram data) → `pilot-prod` (single-region India cloud, e.g., Mumbai `ap-south-1` / Chennai DC for data residency).
- **Observability**: OpenTelemetry traces across FastAPI, SQLAlchemy, Redis, and LangGraph nodes; LLM token cost, latency, and confidence-score dashboards.
- **Feature Flags**: AI auto-routing, WhatsApp live dispatch, and public transparency pages gated behind environment flags for safe progressive rollout.

### Stage 6: Continuous Field Learning Loop (MLOps / PromptOps)
- Every time an MLA Office Admin **corrects** an AI-suggested category, severity, or department, the correction is logged to `ai_validation` (human override dataset).
- Weekly review curates overrides back into the Golden Eval Dataset, updates routing rules/prompts, and re-runs the eval harness before promoting new prompt versions (versioned in Git alongside code).

---

## 6. Recommended Team Structure (Lean Pilot Pod)

| Role | Count | Primary Ownership |
|---|---|---|
| **Tech Lead / Architect** | 1 | Modular monolith design, DB/GIS schema, security/DPDP, code & AI eval review |
| **Senior Backend + AI Engineer** | 1 | FastAPI modules, Officials Outreach engine, LangGraph agents, STT/Translation |
| **Senior React 19 Frontend Engineer** | 1 | Citizen PWA, MLA Command Centre, Officials Directory UI, Leaflet maps, Tamil UX |
| **Data / GIS & QA Automation Engineer** | 1 | LGD/TNRD/DRDA data ETL, Officials roster curation, Playwright/Pytest/Eval harness |
| **Domain / Tamil Operations Coordinator** | 1 (part-time) | Pennagaram constituency data verification, Tamil copy QA, MLA office onboarding |

---

## 7. Key Risks & Mitigations

| Risk | Severity | Concrete Mitigation |
|---|---|---|
| **Unverified electoral vs administrative boundaries** | High | Maintain separate `constituency_local_body_map` & `jurisdiction_map` with effective dates; validate against LGD + ECI rolls in Phase 0. |
| **Government departments slow to adopt Authority Portal** | High | **Officials Contact Directory + Rapid Outreach** works on Day 1 via WhatsApp/SMS/Call/PDF without requiring officers to log in; MLA office tracks official correspondence numbers. |
| **Frequent officer transfers breaking contacts** | High | Decouple `office_posts` from `officers` via `officer_incumbency`; quick 1-click "Report Transfer / Update Officer" workflow in MLA Office. |
| **Poor rural connectivity in Pennagaram/Eriyur hills** | Medium | Lightweight PWA bundle (<200KB initial JS), aggressive image compression client-side, IndexedDB offline draft queue, SMS fallback. |
| **Tamil dialect / Tanglish voice transcription errors** | Medium | Mandatory citizen transcript confirmation screen before submit; hybrid Whisper + AI4Bharat evaluation on Dharmapuri dialect samples. |
| **AI hallucination in Ask Constituency AI** | High | Strict Read-Only SQL/RAG grounding with mandatory record ID citations; hard-refusal prompt when data is absent. |

---

## 8. BRD v1.0 (`mla-brd02.md`) Gap Audit — Done vs. Pending Implementation Tracker

| # | BRD Section / Req ID | Requirement Summary | Status | Target Phase |
|---|---|---|---|---|
| 1 | Sec 2 & 14 (React 19 + FastAPI) | React 19 + TS + Vite + Tailwind PWA (no Angular/Flutter) + FastAPI backend + GH Pages CI | **DONE** | Phase 0 |
| 2 | Sec 3 (`GEO-01`, `GEO-02`) | Dharmapuri 7 Taluks, 5 ACs, 10 Blocks, 33 Pennagaram/Eriyur GPs + 2 TPs, LGD dual mapping | **DONE** | Phase 0 |
| 3 | User Core Req (Officials Directory) | All-dept Govt Officials Contact Directory (25+ depts, 34+ officials), `Cmd+K`, 1-click Call/WhatsApp/SMS/Email, transfer/incumbency, outreach log | **DONE** | Phase 2 |
| 4 | Sec 5 (`CIT-01`, `CIT-02`, `CIT-10`) | Tamil-first Citizen Portal, guest intake without login, zero-login tracking, schemes, emergency, appointments | **DONE** | Phase 1 |
| 5 | Sec 7 (Authority Portal & SLA) | Department officer workspace, referral accept/return, inspection, ATR, SLA escalation to Collector | **DONE** | Phase 3 |
| 6 | Sec 12 (AI Triage & Privacy) | Tamil voice simulation, AI triage, PII redaction, duplicate linking, Golden Eval dataset, Ask Constituency AI + Daily Briefing | **DONE** | Phase 4 & 6 |
| 7 | Sec 11 (`Village 360` & Assets) | Village 360° profile for all 35 local bodies, Public Asset Register with QR codes | **DONE** | Phase 6 |
| 8 | Sec 15 (PWA & Code Splitting) | Offline PWA manifest + Service Worker + `React.lazy` bundles (<100KB initial JS) | **DONE** | Phase 7 |
| 9 | **Sec 13 & 15 (`AC-25`) — Mobile Browser View** | **360px mobile-first responsive shell, sticky bottom mobile navigation bar, Maroon/Yellow/Green civic theme (Sec 13), zero horizontal overflow across all screens** | **PENDING** | **Phase 8** |
| 10 | **Sec 3 (`GEO-03`, `GEO-04`, `AC-03`)** | **Location alias search (e.g. Anchahalli, Billiyanoor, Madhehalli) + "Location not found? Enter text" free-text fallback → Manual Triage** | **PENDING** | **Phase 8** |
| 11 | **Sec 5 (`CIT-04`, `CIT-06`, `CIT-08`, `CIT-09`, `CIT-12`, `CIT-14`)** | **2-Step Review & Submit + Privacy Notice, Primary + Secondary Category (+ Other), Landmark & Incident Date, Photo/PDF file picker, Copy Token & Downloadable Receipt, Citizen Star Rating/Feedback, Assisted Paper Petition Intake** | **PENDING** | **Phase 8** |
| 12 | **Sec 7 (`AC-11`, `AC-14`) — Workflow Gates** | **`Pending` state with 7 canonical Blocker Reasons + Next Review Date, Mandatory Evidence/Exception gate before Closure, Rejected/Duplicate state, External/Unconfirmed vs Onboarded Dept badge** | **PENDING** | **Phase 9** |
| 13 | **Sec 8 & 13.2 (`MLA-08`, `MLA-09`)** | **Global MLA Filter Bar (Local Body, Category, Priority, Overdue), Cohort Closure Pie, Monthly Received/Closed Line Chart, Fund Disposition Pie, CSV Export & Print Report, MLA Commitments / Gram Sabha / Assembly Matters Register** | **PENDING** | **Phase 9** |
| 14 | **Sec 9 & 10 (`FIN-03`, `AC-17`, `PUB-01`–`05`)** | **Explicit Released-Unspent vs Unreleased Sanction math, GO/Sanction Ref, Citizen-facing Public Transparency Works Showcase with Draft→Review→Publish approval** | **PENDING** | **Phase 10** |
| 15 | **Sec 14 & 15 (Audit & Verification)** | **Immutable Audit Log Viewer (`audit_logs`), CSV Location Import Staging preview (`GEO-06`), expanded Vitest acceptance suite (`AC-01`–`AC-25`)** | **PENDING** | **Phase 10** |

