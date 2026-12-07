# Namma Thoguthi MLA (நம்ம தொகுதி MLA) — High-Level Design (HLD)

> **Document Scope**: System Architecture, Container & Module Boundaries, React 19 Web/PWA Architecture, Government Officials Contact Directory & Rapid Outreach Architecture, Dual Administrative/Electoral GIS Design, AI Governance Intelligence Engine, Security & DPDP Compliance, and Deployment Topology.

---

## 1. System Context Diagram (C4 Level 1)

```mermaid
flowchart TB
    subgraph Users["Platform Actors"]
        Citizen["Citizens & Guests<br/>(Tamil-first Mobile/Web PWA)"]
        MLA["MLA & MLA Office Staff<br/>(Command Centre + Rapid Outreach)"]
        Officials["Govt Officials & Authorities<br/>(BDO, Tahsildar, Nodal, Field)"]
        Admin["Super Admin & Auditors"]
    end

    Platform["Namma Thoguthi MLA Platform<br/>(React 19 PWA + FastAPI Modular Monolith)"]

    subgraph External["External Services & Official Data"]
        WhatsApp["WhatsApp Business API<br/>(Outreach + Citizen Alerts)"]
        SMS["DLT SMS / OTP Gateway<br/>(MSG91)"]
        Telephony["Mobile / VoIP Dialer<br/>(tel: / Click-to-Call)"]
        LLM["Configurable LLM / AI4Bharat<br/>(Whisper, IndicTrans2, LLM)"]
        GovData["Official Master Data<br/>(LGD, TNRD, ECI, DRDA, NIC Directory)"]
        Maps["OpenStreetMap / Tile Server"]
    end

    Citizen -->|"Submit / Voice / Track / Public Portal"| Platform
    MLA -->|"Command Centre / Directory / Pass Message"| Platform
    Officials -->|"Accept Referrals / Inspect / Update Evidence"| Platform
    Admin -->|"Master Config / RBAC / Audit"| Platform

    Platform -->|"Pre-filled Templates & Status"| WhatsApp
    Platform -->|"OTP & Alerts"| SMS
    MLA -.->|"1-Click Call + Log"| Telephony
    Platform -->|"STT, Translation, Triage, RAG"| LLM
    GovData -.->|"Periodic ETL Sync"| Platform
    Platform -->|"Map Tiles & Geocoding"| Maps
```

---

## 2. Container & Modular Monolith Architecture (C4 Level 2)

To maximize delivery speed during the Pennagaram pilot while enabling seamless expansion to all 234 Tamil Nadu Assembly Constituencies, the backend is engineered as a **Modular Monolith** with strict internal module boundaries (no cross-module direct table writes; communication through typed service interfaces and domain events).

```mermaid
flowchart TB
    subgraph Client["Web & PWA Layer (React 19 + TypeScript + Vite + Tailwind + shadcn/ui)"]
        CitizenUI["Citizen Portal & Public Transparency"]
        MLAUI["MLA Command Centre & Officials Directory"]
        AuthUI["Authority Portal & Admin Console"]
        OfflineSync["Service Worker + IndexedDB Sync Queue"]
    end

    subgraph Edge["Edge & Gateway"]
        Nginx["Reverse Proxy / WAF / TLS / Rate Limiter"]
    end

    subgraph API["FastAPI Modular Monolith (Python 3.12)"]
        direction LR
        M_Auth["auth_rbac"]
        M_Geo["geo_master"]
        M_Dir["officials_directory"]
        M_Outreach["rapid_outreach"]
        M_Griev["grievances"]
        M_Work["projects_funds"]
        M_Schemes["schemes_public"]
        M_Assets["assets_village360"]
        M_AI["ai_governance"]
        M_Audit["audit_privacy"]
    end

    subgraph Async["Background Workers (Redis Queue)"]
        W_AI["AI Triage / STT / Embedding Worker"]
        W_Msg["WhatsApp / SMS / Email / PDF Worker"]
        W_SLA["SLA & Escalation Scheduler"]
    end

    subgraph Data["Data & Storage Layer"]
        PG[("PostgreSQL 16<br/>+ PostGIS + pgvector")]
        Redis[("Redis 7<br/>Cache / Queues / Rate Limit")]
        S3[("MinIO / S3<br/>Photos, Audio, GOs, PDFs")]
    end

    Client --> Nginx --> API
    API --> PG
    API --> Redis
    API --> S3
    Redis --> Async
    Async --> PG
    Async --> S3
```

---

## 3. Core Architectural Pillars

### 3.1 React 19 Web Application & PWA Architecture
- **Single Codebase, Role-Split Lazy Bundles**: React 19 with `React.lazy` + Vite code-splitting serves 4 distinct portal shells from one repo (`Citizen`, `MLA Command`, `Authority`, `Admin`) so citizens on 3G/4G in rural Pennagaram only download the lightweight Citizen bundle (~150KB gzipped).
- **Tamil-First Bilingual UX**: Default locale `ta-IN` (`Noto Sans Tamil`), instant toggle to `en-IN`. All master data tables (locations, departments, designations, categories, schemes) store `name_en` and `name_ta`.
- **Offline-First Rural Readiness**:
  - Service Worker caches static shell, Tamil/English translation bundles, and Pennagaram location hierarchy JSON.
  - Field coordinators can capture complaints, photos, and GPS offline into IndexedDB (`Dexie.js`); Background Sync uploads automatically when signal returns.
- **No Angular**: Strictly React 19 + TypeScript + Tailwind CSS + shadcn/ui.

### 3.2 Dual-Hierarchy Geographic Architecture (Electoral vs. Administrative)
As established in `docs/BRD.md`, **Revenue Taluks, Assembly Constituencies, Panchayat Unions (Blocks), and Village Panchayats do not share 1:1 boundaries**.

```mermaid
erDiagram
    STATE ||--o{ DISTRICT : contains
    DISTRICT ||--o{ ASSEMBLY_CONSTITUENCY : electoral
    DISTRICT ||--o{ TALUK : revenue
    DISTRICT ||--o{ BLOCK : development

    TALUK ||--o{ FIRKA : contains
    FIRKA ||--o{ REVENUE_VILLAGE : contains

    BLOCK ||--o{ LOCAL_BODY : rural_panchayat
    DISTRICT ||--o{ LOCAL_BODY : town_panchayat_municipality
    LOCAL_BODY ||--o{ HABITATION_WARD : contains

    ASSEMBLY_CONSTITUENCY ||--o{ CONSTITUENCY_LOCAL_BODY_MAP : maps_with_effective_dates
    LOCAL_BODY ||--o{ CONSTITUENCY_LOCAL_BODY_MAP : belongs_to
```

- **LGD-Anchored**: Every administrative unit carries its official Government of India **Local Government Directory (`lgd_code`)**.
- **Zero-Friction Citizen Selection**: Citizens pick `Local Body → Village / Habitation / Ward` (or drop a GPS pin). The backend resolves `constituency_id`, `block_id`, `taluk_id`, `firka_id`, and `department_jurisdiction` automatically.
- **Multi-Tenant Scaling**: `constituency_id` acts as the primary tenant isolation key, allowing Pennagaram (`058`) → all 5 Dharmapuri constituencies (`057`–`061`) → all 234 Tamil Nadu constituencies without schema changes.

---

## 4. Government Officials Contact Directory & Rapid Outreach Engine

This module is the operational backbone allowing the MLA, Personal Assistant (PA), and Constituency Coordinators to **immediately reach the exact government official and pass a message to get issues resolved**, even before departments adopt the Authority Portal.

### 4.1 Directory Data Model Strategy
- **27+ Department Coverage**: Revenue (Collector, DRO, RDO, Tahsildar, RI, VAO), Rural Development (DRDA PD, BDO, Deputy BDO, Panchayat Secretary), TWAD Board (EE, AEE, AE), TANGEDCO/TNEB (SE, EE, AE, Wireman/Section), Highways, WRD/PWD, Health (DDHS, BMO, PHC Medical Officer), School Education (CEO, DEO, BEO), Police (SP, DSP, Inspector, SI), Agriculture, Animal Husbandry, Civil Supplies (DSO, TSO), Social Welfare/ICDS, Forest (DFO, Ranger), TNSTC, Telecom, TNPCB, Disaster Management, Town Panchayats (EO).
- **Post vs. Person Separation**:
  - `office_posts`: Permanent government seat (e.g., *Assistant Engineer — TANGEDCO Pennagaram Section*, mapped to specific `lgd_code` jurisdictions and `escalation_parent_post_id`).
  - `officers`: Individual person (Name EN/TA, Official Mobile, CUG, WhatsApp number, Official Email, Photo).
  - `officer_incumbency`: Active assignment linking `post_id ↔ officer_id` with `start_date`, `end_date`, `is_acting` (in-charge), and `verified_at`. Transfers update one row without breaking historical complaint logs.

### 4.2 Rapid "Pass the Message" Sequence Flow

```mermaid
sequenceDiagram
    actor MLA as MLA / PA / Coordinator
    participant UI as React 19 UI (Complaint 360 / Cmd+K)
    participant API as FastAPI (Directory + Outreach)
    participant DB as PostgreSQL
    participant Queue as Redis Worker
    participant WA as WhatsApp / SMS / Email
    actor Officer as Responsible Govt Official

    MLA->>UI: Open Complaint OR Press Cmd+K ("Koothapadi Water")
    UI->>API: GET /directory/resolve?category=water&local_body_id=koothapadi
    API->>DB: Match jurisdiction_map + active officer_incumbency + escalation chain
    DB-->>API: Primary (AE TWAD), Supervisor (BDO Pennagaram), Escalation (DRDA PD / Collector)
    API-->>UI: Display Officer Cards with 1-Click Actions

    MLA->>UI: Click "Pass Message via WhatsApp" (auto-filled TA/EN template)
    UI->>API: POST /outreach/dispatch (complaint_id, officer_id, channel, message, attach_pdf)
    API->>DB: Insert official_outreach_logs (status=QUEUED) + set follow-up reminder
    API->>Queue: Enqueue dispatch job (+ optional MLA Referral PDF generation)
    API-->>UI: Return outreach_id + instant wa.me fallback link if needed

    Queue->>WA: Send WhatsApp / SMS / Email with Ticket ID, Village, Summary, Photo Link
    WA-->>Officer: Delivers actionable message
    WA-->>API: Delivery / Read webhook updates official_outreach_logs
    MLA->>UI: Log Officer Call Outcome / Commitment Date
```

### 4.3 Rapid Outreach Features
1. **Context-Aware Auto-Match**: Inside any Complaint 360, Village 360, or Escalation card, the right sidebar pins the **Responsible Officials Strip** (Primary, Block/Taluk Head, District Head).
2. **Global `Cmd+K` Official Finder**: Search by village name, department, designation, or officer name in Tamil or English in <2 seconds.
3. **Bilingual Smart Templates**: Pre-populated templates (e.g., *Urgent Water Supply Disruption*, *MLA Follow-up Reminder*, *Emergency Safety Alert*, *Formal Referral Letter*) automatically interpolate `{complaint_ref}`, `{village_ta}`, `{summary_ta}`, `{affected_households}`, `{gps_link}`, and `{mla_office_contact}`.
4. **Multi-Channel Dispatch**:
   - **WhatsApp Business API** (primary in Tamil Nadu administration) with automatic `wa.me` deep-link fallback if API template window is closed.
   - **Click-to-Call (`tel:`)** with an automatic post-call modal to record outcome (*Answered / Promised Action by Date / No Answer / Transferred*).
   - **DLT SMS** for low-connectivity field officers.
   - **Official Referral Letter (PDF)** generated via WeasyPrint with unique dispatch number (`MLA-PNG-REF-2026-XXXX`).
5. **Emergency Broadcast**: Multi-select outreach to all relevant department heads (e.g., Tahsildar + BDO + TANGEDCO AE + Police Inspector) during P0 critical incidents.

---

## 5. Seven Intelligence Layers & AI Governance Architecture

The platform connects all 7 intelligence layers from `docs/BRD.md` through a unified **LangGraph AI Orchestration Engine** with mandatory **Human-in-the-Loop (HITL)** guardrails:

```mermaid
flowchart LR
    Input["Citizen Input<br/>(Tamil Voice / Text / Photo)"] --> STT["Tamil Voice Agent<br/>(Whisper / AI4Bharat)"]
    STT --> Confirm["Citizen Confirms<br/>Transcript (HITL)"]
    Confirm --> Trans["Translation Agent<br/>(IndicTrans2 TA↔EN)"]
    Trans --> Parallel["Parallel Triage Graph (LangGraph)"]

    subgraph Parallel
        Class["Classification Agent<br/>(27 Categories)"]
        Loc["Location Agent<br/>(Fuzzy LGD Match)"]
        Sev["Severity Agent<br/>(P0-P4 Risk)"]
        Dup["Duplicate Agent<br/>(pgvector + PostGIS)"]
        Priv["Privacy Agent<br/>(PII Redaction)"]
    end

    Parallel --> Route["Department Routing Agent<br/>(Category + Jurisdiction Rule Check)"]
    Route --> Review["MLA Office Verification<br/>(Accept / Override → ai_validation)"]
```

### 5.1 Grounded "Ask Your Constituency AI" Architecture
- **Strict Grounding**: Uses a read-only PostgreSQL role scoped strictly to the MLA's `constituency_id` + `pgvector` semantic index over complaints, projects, funds, schemes, and GOs.
- **Query Pipeline**: Bilingual Question (TA/EN) → Intent Router → Parameterized Safe SQL / Vector Retrieval → Synthesis LLM → **Mandatory Citation Verifier** (every claim must link to a `complaint_ref`, `project_code`, or `sanction_order_id`).
- **Zero Hallucination Policy**: If no verified record exists, the assistant explicitly responds that no records were found.

---

## 6. Security, Privacy & DPDP Act Architecture

| Control Domain | High-Level Design |
|---|---|
| **Authentication** | Citizens: Zero-login submission + Reference/Tracking Code (optional OTP in pilot). MLA/Staff/Officers: Mandatory Mobile OTP + Password/JWT (RS256, 15m access / 7d rotating refresh) + TOTP MFA for Admin/MLA/Finance roles. |
| **Authorization (RBAC + ABAC)** | 14 roles enforced at FastAPI dependency layer + PostgreSQL Row-Level Security (RLS) on `constituency_id`, `department_id`, and `local_body_id`. |
| **Officials Directory Privacy** | Officer direct mobile/CUG numbers masked by default in API serializers; unmasked **only** for `SUPER_ADMIN`, `MLA`, `MLA_OFFICE_ADMIN`, `CONSTITUENCY_COORDINATOR`, and authorized peer officers — every contact view/export is written to `access_logs`. |
| **DPDP Act & Political Neutrality** | Hard schema ban on Aadhaar, caste, religion, or political affiliation fields. Explicit consent timestamps (`consent_records`). Confidential complaints encrypted at field level (AES-256-GCM) and hidden from general queues. |
| **Public Portal Redaction** | Automated Privacy Agent strips citizen names, phone numbers, and exact home addresses before any record appears on public dashboards or transparency galleries. |
| **File & API Hardening** | Strict MIME/magic-byte check + ClamAV scan on uploads; pre-signed short-lived S3 URLs; Redis sliding-window rate limiting + Cloudflare Turnstile / hCaptcha on anonymous submission; append-only immutable `audit_logs`. |

---

## 7. Deployment & Scaling Strategy

| Stage | Target Scope | Infrastructure Topology |
|---|---|---|
| **Stage 1: Pennagaram Pilot** | 1 Constituency (~33 GPs + 2 TPs, ~250k population) | Single India-region VM (8 vCPU, 32GB RAM) running **Docker Compose**: Nginx + React 19 static PWA + FastAPI (4 Uvicorn workers) + Redis + Worker + PostgreSQL 16 (PostGIS/pgvector) + MinIO. Automated daily encrypted backups to S3. |
| **Stage 2: Dharmapuri District** | 5 Constituencies (251 GPs, ~1.5M population) | Managed PostgreSQL (HA with Read Replica for analytics/Ask AI), Managed Redis, S3 + CloudFront CDN for PWA/media, 2+ stateless FastAPI containers behind Load Balancer, dedicated GPU/API inference for Tamil STT/LLM. |
| **Stage 3: Tamil Nadu Statewide** | 234 Constituencies (12,500+ GPs, ~75M population) | Kubernetes (EKS/GKE Mumbai/Chennai), PostgreSQL partitioned by `district_id` / `constituency_id` with Citus or read-replica pool, extracted AI/Outreach microservices from clean modular monolith seams, multi-tenant SSO/e-Governance integration. |
