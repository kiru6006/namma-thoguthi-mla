# Namma Thoguthi MLA (நம்ம தொகுதி MLA) — Low-Level Design (LLD)

> **Document Scope**: Monorepo Layout, PostgreSQL + PostGIS + pgvector DDL Schema (including Officials Contact Directory & Rapid Outreach Engine), 10-Stage Complaint State Machine, REST API Contracts, React 19 Frontend Architecture, LangGraph AI Pipeline Specs, and Redis Background Jobs.

---

## 1. Monorepo & Codebase Structure

```text
namma-thoguthi-mla/
├── apps/
│   ├── web/                          # React 19 + TypeScript + Vite + Tailwind + shadcn/ui PWA
│   │   ├── public/                   # PWA manifest, icons, Noto Sans Tamil fonts
│   │   └── src/
│   │       ├── app/                  # Router (React Router v7), Providers, ErrorBoundary
│   │       ├── locales/              # ta-IN/ and en-IN/ i18next JSON namespaces
│   │       ├── lib/                  # Generated OpenAPI client, TanStack Query, Dexie offline DB
│   │       ├── components/ui/        # shadcn/ui primitives (Button, Dialog, Command, Sheet...)
│   │       └── features/
│   │           ├── citizen/          # Home, Submit (<60s), Voice Recorder, Track, My Village
│   │           ├── mla-command/      # Smartboard, Complaint 360, Village/Panchayat/Dept 360, Ask AI
│   │           ├── officials/        # Officials Directory, Cmd+K Quick-Find, Rapid Outreach Drawer
│   │           ├── authority/        # Officer Inbox, Accept/Transfer, Inspection, Evidence Upload
│   │           ├── projects-funds/   # Works, Milestones, Fund Ledger, Anomaly Review
│   │           ├── schemes-public/   # Govt Schemes, Public Transparency Portal, Appointments
│   │           └── admin/            # Geo Master, Dept/Category Master, RBAC, SLA, Audit
│   └── api/                          # Python 3.12 + FastAPI Modular Monolith
│       ├── alembic/                  # Database migrations
│       └── src/
│           ├── core/                 # Config, DB session, Redis, S3/MinIO, Security, OTel
│           ├── modules/
│           │   ├── auth_rbac/        # OTP, JWT, TOTP MFA, 14-role RBAC + scope guards
│           │   ├── geo_master/       # LGD hierarchy, dual electoral/admin mapping, PostGIS
│           │   ├── directory/        # Departments, Offices, Posts, Officers, Incumbency
│           │   ├── outreach/         # Rapid Message Dispatch (WhatsApp/SMS/Email/PDF/Call Log)
│           │   ├── grievances/       # Complaints, 10-stage workflow, Referrals, Escalations
│           │   ├── projects_funds/   # Projects, Milestones, Sanctions, Releases, Expenditure
│           │   ├── schemes_public/   # Schemes, Public Showcase, Appointments, Meetings
│           │   ├── assets_village/   # Public Asset Register, QR codes, Village 360 aggregator
│           │   ├── ai_governance/    # LangGraph agents, Whisper/IndicTrans2, Ask Constituency AI
│           │   └── audit_privacy/    # Immutable audit_logs, access_logs, PII redaction
│           └── workers/              # ARQ / Celery background tasks (AI, Outreach, SLA, Reports)
├── data/
│   └── seed/                         # LGD CSVs, Pennagaram/Eriyur GPs, 27 Categories, Officials CSV
├── evals/                            # AI-SDLC Golden Dataset (200+ Tamil complaints & eval runner)
├── infra/
│   ├── docker-compose.yml            # Local/Pilot stack (PG+PostGIS+pgvector, Redis, MinIO, API, Web)
│   └── nginx/                        # TLS, gzip/brotli, rate-limit, PWA cache headers
└── .github/workflows/                # CI: Lint, Pytest, Vitest, Playwright, AI Evals, Trivy
```

---

## 2. Database Schema (PostgreSQL 16 + PostGIS + pgvector)

> **Conventions**: `UUID` primary keys (`gen_random_uuid()`), `TIMESTAMPTZ` timestamps, bilingual columns (`name_en`, `name_ta`), `constituency_id` tenant scoping, and strict prohibition of Aadhaar/caste/religion/political-affiliation columns.

### 2.1 Geographic Master & Dual Mapping (`geo_master`)

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE districts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lgd_code VARCHAR(16) UNIQUE NOT NULL,
    name_en VARCHAR(120) NOT NULL,
    name_ta VARCHAR(160) NOT NULL,
    geom GEOMETRY(MultiPolygon, 4326)
);

CREATE TABLE constituencies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    district_id UUID NOT NULL REFERENCES districts(id),
    eci_code VARCHAR(10) UNIQUE NOT NULL,       -- e.g. '058' for Pennagaram
    name_en VARCHAR(120) NOT NULL,
    name_ta VARCHAR(160) NOT NULL,
    is_pilot BOOLEAN DEFAULT FALSE,
    geom GEOMETRY(MultiPolygon, 4326)
);

CREATE TABLE taluks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    district_id UUID NOT NULL REFERENCES districts(id),
    lgd_code VARCHAR(16) UNIQUE NOT NULL,
    revenue_division VARCHAR(100) NOT NULL,     -- Dharmapuri / Harur
    name_en VARCHAR(120) NOT NULL,
    name_ta VARCHAR(160) NOT NULL
);

CREATE TABLE blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    district_id UUID NOT NULL REFERENCES districts(id),
    lgd_code VARCHAR(16) UNIQUE NOT NULL,
    name_en VARCHAR(120) NOT NULL,
    name_ta VARCHAR(160) NOT NULL
);

CREATE TABLE local_bodies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    district_id UUID NOT NULL REFERENCES districts(id),
    block_id UUID REFERENCES blocks(id),        -- NULL for Town Panchayats / Municipalities
    taluk_id UUID REFERENCES taluks(id),
    lgd_code VARCHAR(20) UNIQUE NOT NULL,
    body_type VARCHAR(30) NOT NULL CHECK (body_type IN ('VILLAGE_PANCHAYAT','TOWN_PANCHAYAT','MUNICIPALITY')),
    name_en VARCHAR(150) NOT NULL,
    name_ta VARCHAR(200) NOT NULL,
    population INT,
    households INT,
    geom GEOMETRY(MultiPolygon, 4326)
);

-- Separate Electoral Mapping (supports overlapping/split local bodies with effective dates)
CREATE TABLE constituency_local_body_map (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    constituency_id UUID NOT NULL REFERENCES constituencies(id),
    local_body_id UUID NOT NULL REFERENCES local_bodies(id),
    effective_from DATE NOT NULL,
    effective_to DATE,
    source_record VARCHAR(200) NOT NULL,        -- e.g. 'ECI_ROLL_2026'
    UNIQUE (constituency_id, local_body_id, effective_from)
);

CREATE TABLE habitations_wards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    local_body_id UUID NOT NULL REFERENCES local_bodies(id),
    lgd_code VARCHAR(24),
    unit_type VARCHAR(20) NOT NULL CHECK (unit_type IN ('HABITATION','REVENUE_VILLAGE','WARD')),
    name_en VARCHAR(150) NOT NULL,
    name_ta VARCHAR(200) NOT NULL,
    centroid GEOMETRY(Point, 4326)
);

CREATE INDEX idx_habitations_trgm ON habitations_wards USING gin (name_en gin_trgm_ops);
CREATE INDEX idx_local_bodies_geom ON local_bodies USING gist (geom);
```

### 2.2 Government Officials Contact Directory & Rapid Outreach (`directory`, `outreach`)

```sql
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(40) UNIQUE NOT NULL,           -- e.g. 'TWAD', 'TANGEDCO', 'REVENUE', 'DRDA', 'HIGHWAYS'
    name_en VARCHAR(160) NOT NULL,
    name_ta VARCHAR(200) NOT NULL,
    emergency_helpline VARCHAR(30),             -- Public helpline shown to citizens
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE offices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID NOT NULL REFERENCES departments(id),
    district_id UUID NOT NULL REFERENCES districts(id),
    jurisdiction_level VARCHAR(24) NOT NULL CHECK (
        jurisdiction_level IN ('STATE','DISTRICT','DIVISION','TALUK','BLOCK','FIRKA','LOCAL_BODY')
    ),
    jurisdiction_ref_id UUID,                   -- FK to district/taluk/block/local_body based on level
    office_name_en VARCHAR(200) NOT NULL,
    office_name_ta VARCHAR(240),
    address TEXT,
    landline VARCHAR(30),
    public_email VARCHAR(160),
    location GEOMETRY(Point, 4326)
);

-- Permanent government seat (decoupled from individual officer so transfers don't break routing)
CREATE TABLE office_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    office_id UUID NOT NULL REFERENCES offices(id),
    department_id UUID NOT NULL REFERENCES departments(id),
    designation_en VARCHAR(150) NOT NULL,       -- e.g. 'Block Development Officer (BDO)', 'AE - TANGEDCO'
    designation_ta VARCHAR(200),
    hierarchy_tier SMALLINT NOT NULL CHECK (hierarchy_tier BETWEEN 1 AND 5), -- 1=Field, 2=Block/Taluk, 3=Division, 4=District, 5=State
    escalation_parent_post_id UUID REFERENCES office_posts(id),
    handles_categories TEXT[],                  -- Optional override for specific category codes
    is_public_emergency BOOLEAN DEFAULT FALSE
);

-- Individual officer contact record (mobile/CUG restricted via RBAC & access_logs)
CREATE TABLE officers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name_en VARCHAR(150) NOT NULL,
    full_name_ta VARCHAR(180),
    mobile_primary VARCHAR(20) NOT NULL,
    mobile_cug VARCHAR(20),
    whatsapp_number VARCHAR(20),
    is_whatsapp_enabled BOOLEAN DEFAULT TRUE,
    official_email VARCHAR(160),
    preferred_language VARCHAR(5) DEFAULT 'ta' CHECK (preferred_language IN ('ta','en')),
    user_id UUID,                               -- Linked if officer activates Authority Portal login
    is_active BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Incumbency history (tracks current officer + acting/additional charge + transfers)
CREATE TABLE officer_incumbency (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES office_posts(id),
    officer_id UUID NOT NULL REFERENCES officers(id),
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    is_acting BOOLEAN NOT NULL DEFAULT FALSE,   -- In-charge / Additional charge
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    verified_at TIMESTAMPTZ,
    verified_by UUID,
    notes TEXT
);

CREATE UNIQUE INDEX uq_active_primary_incumbent
    ON officer_incumbency (post_id) WHERE is_current = TRUE AND is_acting = FALSE;

-- Bilingual message templates for 1-click MLA/PA outreach
CREATE TABLE outreach_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(60) UNIQUE NOT NULL,           -- e.g. 'URGENT_WATER_WA', 'FOLLOWUP_OVERDUE_SMS', 'MLA_REFERRAL_PDF'
    channel VARCHAR(20) NOT NULL CHECK (channel IN ('WHATSAPP','SMS','EMAIL','PDF_LETTER')),
    title_en VARCHAR(120) NOT NULL,
    body_ta TEXT NOT NULL,
    body_en TEXT NOT NULL,
    dlt_template_id VARCHAR(64),                -- Required for India DLT SMS compliance
    wa_template_name VARCHAR(80),               -- Approved Meta/Gupshup template name
    is_active BOOLEAN DEFAULT TRUE
);

-- Complete audit trail of every call, WhatsApp, SMS, email, or letter sent to officials
CREATE TABLE official_outreach_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    constituency_id UUID NOT NULL REFERENCES constituencies(id),
    complaint_id UUID,                          -- Nullable for general/project outreach
    project_id UUID,
    post_id UUID NOT NULL REFERENCES office_posts(id),
    officer_id UUID NOT NULL REFERENCES officers(id),
    initiated_by_user_id UUID NOT NULL,
    channel VARCHAR(20) NOT NULL CHECK (channel IN ('CALL','WHATSAPP','SMS','EMAIL','PDF_LETTER','IN_APP')),
    template_id UUID REFERENCES outreach_templates(id),
    message_snapshot TEXT,
    referral_letter_s3_key VARCHAR(300),
    provider_message_id VARCHAR(120),
    delivery_status VARCHAR(24) NOT NULL DEFAULT 'QUEUED'
        CHECK (delivery_status IN ('QUEUED','SENT','DELIVERED','READ','FAILED','LOGGED_CALL')),
    call_outcome VARCHAR(32)
        CHECK (call_outcome IN ('ANSWERED_ACTION_PROMISED','ANSWERED_NEEDS_FUNDS','NO_ANSWER','WRONG_JURISDICTION','TRANSFERRED')),
    officer_commitment_note TEXT,
    followup_due_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_outreach_complaint ON official_outreach_logs (complaint_id, created_at DESC);
CREATE INDEX idx_outreach_officer ON official_outreach_logs (officer_id, created_at DESC);
```

### 2.3 Users, RBAC, Complaints, Projects, Funds, AI & Audit (Core Tables)

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mobile VARCHAR(20) UNIQUE,
    email VARCHAR(160) UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    role_code VARCHAR(32) NOT NULL CHECK (role_code IN (
        'SUPER_ADMIN','MLA','MLA_OFFICE_ADMIN','CONSTITUENCY_COORDINATOR',
        'DEPT_NODAL_OFFICER','DISTRICT_AUTHORITY','BDO','TAHSILDAR',
        'PANCHAYAT_SECRETARY','FIELD_OFFICER','FINANCE_REVIEWER',
        'CITIZEN','AUDITOR'
    )),
    constituency_id UUID REFERENCES constituencies(id),
    department_id UUID REFERENCES departments(id),
    mfa_enabled BOOLEAN DEFAULT FALSE,
    totp_secret_enc BYTEA,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE complaint_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(40) UNIQUE NOT NULL,
    parent_id UUID REFERENCES complaint_categories(id),
    name_en VARCHAR(120) NOT NULL,
    name_ta VARCHAR(160) NOT NULL,
    default_department_id UUID REFERENCES departments(id),
    default_priority VARCHAR(4) DEFAULT 'P2' CHECK (default_priority IN ('P0','P1','P2','P3','P4'))
);

CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_no VARCHAR(32) UNIQUE NOT NULL,   -- e.g. 'PN-058-2026-000124'
    tracking_code_hash VARCHAR(128) NOT NULL,   -- Private 6-8 char tracking token (hashed)
    constituency_id UUID NOT NULL REFERENCES constituencies(id),
    local_body_id UUID NOT NULL REFERENCES local_bodies(id),
    habitation_id UUID REFERENCES habitations_wards(id),
    request_type VARCHAR(24) NOT NULL DEFAULT 'COMPLAINT' CHECK (request_type IN (
        'COMPLAINT','SERVICE_REQUEST','DEVELOPMENT_DEMAND','WELFARE_ASSISTANCE',
        'COLLECTIVE_PETITION','POLICY_REPRESENTATION','EMERGENCY'
    )),
    category_id UUID REFERENCES complaint_categories(id),
    priority VARCHAR(4) NOT NULL DEFAULT 'P2' CHECK (priority IN ('P0','P1','P2','P3','P4')),
    status VARCHAR(28) NOT NULL DEFAULT 'REGISTERED' CHECK (status IN (
        'REGISTERED','AI_CLASSIFIED','OFFICE_VERIFIED','REFERRED','ACKNOWLEDGED',
        'INSPECTION_PLANNED','IN_PROGRESS','RESOLUTION_SUBMITTED','VERIFIED','CLOSED','REOPENED'
    )),
    description_ta TEXT,
    description_en TEXT,
    citizen_name_enc BYTEA,                     -- Encrypted PII
    citizen_mobile_enc BYTEA,                   -- Encrypted PII
    affected_people_est INT,
    is_confidential BOOLEAN DEFAULT FALSE,
    incident_location GEOMETRY(Point, 4326),
    duplicate_of_id UUID REFERENCES complaints(id),
    assigned_department_id UUID REFERENCES departments(id),
    assigned_post_id UUID REFERENCES office_posts(id),
    sla_ack_due_at TIMESTAMPTZ,
    sla_resolve_due_at TIMESTAMPTZ,
    embedding VECTOR(1024),                     -- Multilingual embedding for semantic duplicate search
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_complaints_tenant_status ON complaints (constituency_id, status, priority);
CREATE INDEX idx_complaints_embedding ON complaints USING hnsw (embedding vector_cosine_ops);

CREATE TABLE complaint_evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    stage VARCHAR(24) NOT NULL CHECK (stage IN ('SUBMISSION','INSPECTION','IN_PROGRESS','RESOLUTION')),
    media_type VARCHAR(16) NOT NULL CHECK (media_type IN ('PHOTO','VIDEO','AUDIO','PDF')),
    s3_key VARCHAR(300) NOT NULL,
    is_public_safe BOOLEAN DEFAULT FALSE,       -- True only after Privacy Agent redaction/approval
    uploaded_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id),
    department_id UUID NOT NULL REFERENCES departments(id),
    post_id UUID NOT NULL REFERENCES office_posts(id),
    referral_ref_no VARCHAR(64) NOT NULL,       -- Official MLA office correspondence number
    status VARCHAR(24) NOT NULL DEFAULT 'SENT'
        CHECK (status IN ('SENT','ACCEPTED','TRANSFER_REQUESTED','DECLINED')),
    referred_by UUID NOT NULL REFERENCES users(id),
    acknowledged_at TIMESTAMPTZ,
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id),
    from_status VARCHAR(28),
    to_status VARCHAR(28) NOT NULL,
    changed_by UUID REFERENCES users(id),
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Projects & Fund Traceability (MLACDS, MPLADS, JJM, MGNREGS, etc.)
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_code VARCHAR(32) UNIQUE NOT NULL,   -- e.g. 'PN-WATER-001'
    constituency_id UUID NOT NULL REFERENCES constituencies(id),
    local_body_id UUID NOT NULL REFERENCES local_bodies(id),
    executing_department_id UUID NOT NULL REFERENCES departments(id),
    initiation_type VARCHAR(24) NOT NULL CHECK (initiation_type IN ('MLA_INITIATED','MLA_RECOMMENDED','DEPT_LED')),
    title_en VARCHAR(220) NOT NULL,
    title_ta VARCHAR(260),
    fund_source_code VARCHAR(32) NOT NULL,      -- MLACDS, MPLADS, JJM, MGNREGS, PMAY_G, etc.
    estimated_cost_inr NUMERIC(14,2),
    sanctioned_amount_inr NUMERIC(14,2),
    released_amount_inr NUMERIC(14,2) DEFAULT 0,
    expenditure_inr NUMERIC(14,2) DEFAULT 0,
    physical_completion_pct SMALLINT DEFAULT 0 CHECK (physical_completion_pct BETWEEN 0 AND 100),
    current_blocker TEXT,
    status VARCHAR(24) NOT NULL DEFAULT 'PROPOSED',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Validation (Human-in-the-loop override dataset for AI-SDLC continuous learning)
CREATE TABLE ai_validation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id),
    agent_name VARCHAR(48) NOT NULL,
    model_version VARCHAR(64) NOT NULL,
    ai_output JSONB NOT NULL,
    confidence NUMERIC(4,3),
    human_action VARCHAR(16) CHECK (human_action IN ('ACCEPTED','OVERRIDDEN','REJECTED')),
    human_override JSONB,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ
);

-- Append-Only Immutable Audit & Access Logs
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_user_id UUID,
    actor_role VARCHAR(32),
    action VARCHAR(64) NOT NULL,
    entity_type VARCHAR(48) NOT NULL,
    entity_id UUID,
    diff_json JSONB,
    ip_address INET,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Revoke UPDATE/DELETE on audit_logs at DB role level.
```

---

## 3. Complaint 10-Stage Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> REGISTERED : Citizen / Assisted Submit
    REGISTERED --> AI_CLASSIFIED : LangGraph Triage
    AI_CLASSIFIED --> OFFICE_VERIFIED : MLA Office Review & Dedup
    REGISTERED --> OFFICE_VERIFIED : Manual Triage Fallback
    OFFICE_VERIFIED --> REFERRED : Refer to Dept / Pass Message
    REFERRED --> ACKNOWLEDGED : Officer Accepts
    REFERRED --> OFFICE_VERIFIED : Jurisdiction Transfer Requested
    ACKNOWLEDGED --> INSPECTION_PLANNED : Schedule Field Visit
    INSPECTION_PLANNED --> IN_PROGRESS : Action Plan / Fund Linked
    IN_PROGRESS --> RESOLUTION_SUBMITTED : Upload ATR + After Photo
    RESOLUTION_SUBMITTED --> VERIFIED : Citizen Confirm / Field Verify
    VERIFIED --> CLOSED : Final Sign-off
    CLOSED --> REOPENED : Citizen Disputes within 15 Days
    REOPENED --> REFERRED : Escalated Re-assignment
```

- **Strict Guardrail**: `REFERRED` explicitly tracks MLA recommendation + official correspondence number; it never renders as department-accepted until `ACKNOWLEDGED`.
- **P0 Critical Bypass**: P0 complaints immediately show emergency helplines to the citizen and trigger an instant high-priority outreach alert to MLA Office + P0 emergency contacts.

---

## 4. Key REST API Contracts (FastAPI v1)

Base URL: `/api/v1` | OpenAPI 3.1 auto-exported to `apps/web/src/lib/api-types.ts`.

| Method & Path | Roles | Purpose |
|---|---|---|
| `GET /geo/constituencies/{id}/tree` | Public | Cached cascading Local Bodies → Habitations/Wards (EN + TA) |
| `POST /complaints` | Public / Staff | Submit complaint (text/voice/photos/GPS); returns `reference_no` + `tracking_code` |
| `GET /complaints/track` | Public | Track by `reference_no` + `tracking_code` (redacted status timeline) |
| `GET /complaints/{id}` | MLA / Staff / Assigned | Full Complaint 360 (timeline, evidence, AI suggestions, outreach logs) |
| `POST /complaints/{id}/refer` | MLA / Office Admin | Create official referral + optional immediate outreach |
| `GET /directory/officials` | MLA / Staff / Officers | Searchable directory filtered by `department`, `block`, `taluk`, `local_body`, `q` |
| `GET /directory/resolve` | MLA / Staff | **Auto-resolve** Primary + Supervisor + Escalation officials for `(category_id, local_body_id)` |
| `PATCH /directory/posts/{post_id}/incumbent` | MLA Office Admin / Admin | Handle officer transfer / acting charge in 1 click |
| `POST /outreach/dispatch` | MLA / Office Admin / Coord | **Pass the message** via WhatsApp / SMS / Email / PDF Letter & log to `official_outreach_logs` |
| `POST /outreach/call-log` | MLA / Office Admin / Coord | Record 1-click call outcome + commitment date + follow-up reminder |
| `GET /dashboard/mla/executive` | MLA / Office Admin | 2-minute Executive Smartboard KPIs, dept breakdown, trends, overdue alerts |
| `GET /villages/{local_body_id}/360` | MLA / Staff | Village 360 profile (infra, open complaints, funds, works, gap score) |
| `POST /ai/voice/transcribe` | Public / Staff | Tamil audio → transcript for citizen confirmation |
| `POST /ai/ask-constituency` | MLA / Office Admin | Grounded bilingual Q&A returning answer + mandatory `citations[]` |

### Sample Contract: Auto-Resolve & Dispatch Message to Official

**`GET /api/v1/directory/resolve?category_code=DRINKING_WATER&local_body_id=<koothapadi-uuid>`**
```json
{
  "jurisdiction": { "local_body": "Koothapadi", "block": "Pennagaram", "taluk": "Pennagaram" },
  "chain": [
    {
      "tier": 1,
      "role_label": "Primary Action Officer",
      "post_id": "uuid-post-1",
      "department": { "code": "TWAD", "name_en": "TWAD Board", "name_ta": "தமிழ்நாடு குடிநீர் வடிகால் வாரியம்" },
      "designation_en": "Assistant Engineer (Rural Water Supply)",
      "officer": {
        "id": "uuid-off-1",
        "full_name_en": "R. Karthikeyan",
        "mobile_primary": "+919443XXXXXX",
        "whatsapp_number": "+919443XXXXXX",
        "is_acting": false
      }
    },
    {
      "tier": 2,
      "role_label": "Block Supervisor",
      "post_id": "uuid-post-2",
      "department": { "code": "DRDA", "name_en": "Rural Development", "name_ta": "ஊரக வளர்ச்சித் துறை" },
      "designation_en": "Block Development Officer (Pennagaram)",
      "officer": { "id": "uuid-off-2", "full_name_en": "S. Meenakshi", "mobile_primary": "+919442XXXXXX" }
    }
  ]
}
```

**`POST /api/v1/outreach/dispatch`**
```json
{
  "complaint_id": "uuid-complaint",
  "post_id": "uuid-post-1",
  "officer_id": "uuid-off-1",
  "channel": "WHATSAPP",
  "template_code": "MLA_URGENT_ACTION_TA",
  "custom_note": "100 குடும்பங்களுக்கு 10 நாட்களாக குடிநீர் இல்லை. இன்று மாலைக்குள் ஆய்வு செய்து தகவல் தெரிவிக்கவும்.",
  "attach_referral_pdf": true,
  "followup_hours": 24
}
```

---

## 5. React 19 Frontend Low-Level Design

### 5.1 Key Architectural Patterns
- **React 19 Features**: Use `useActionState` / `useOptimistic` for instant status updates & outreach logging, and `Suspense` boundaries per dashboard widget so slow charts never block KPI cards.
- **State Separation**:
  - **Server State**: TanStack Query v5 (`staleTime: 5m` for geo/directory masters, `30s` for live queues).
  - **Client UI State**: Zustand (active locale `ta`/`en`, `Cmd+K` Official Finder modal state, selected constituency).
  - **Offline Queue**: Dexie.js stores `offline_complaints` and `offline_media_blobs`; a background sync hook drains the queue on `window.online`.
- **Global Quick-Contact UX (`OfficialCommandPalette.tsx`)**:
  - Accessible anywhere in MLA Portal via `Cmd+K` (desktop) or floating phone-book button (mobile).
  - Fuzzy search across Tamil & English names, departments, designations, and panchayats.
  - Inline action buttons on every result row: **Call**, **WhatsApp**, **SMS**, **Send Referral PDF**.

### 5.2 Bilingual Design System (`ta-IN` First)
- Typography: `Noto Sans Tamil` + `Inter` loaded with `font-display: swap`.
- Citizen Portal uses large touch targets (`min-h-12`), icon+Tamil label cards, high-contrast status badges, and client-side WebP image compression (`browser-image-compression`, max 1280px, <300KB) before upload.

---

## 6. AI Pipeline & Background Worker Low-Level Specs

### 6.1 LangGraph Triage Graph (`modules/ai_governance/triage_graph.py`)
- **State**: `TriageState(complaint_id, text_ta, text_en, local_body_id, category_code, priority, duplicate_ids, suggested_dept_id, confidence, pii_redacted_text)`.
- **Nodes**:
  1. `translate_node`: IndicTrans2 (or configured LLM fallback) ensures both `ta` and `en` text exist.
  2. `classify_and_severity_node`: Structured Pydantic JSON output constrained to the 27 canonical `category_code`s and `P0`–`P4`.
  3. `duplicate_search_node`: `pgvector` cosine similarity (`> 0.82`) filtered within `PostGIS ST_DWithin(incident_location, 2000m)` and `created_at > NOW() - INTERVAL '30 days'`.
  4. `jurisdiction_route_node`: Deterministic rule table `(category_code, local_body_type)` combined with LLM suggestion; flags `needs_human_jurisdiction_check = True` for multi-owner assets (e.g., Roads: Panchayat vs Highways vs NHAI).
  5. `privacy_redact_node`: Strips phone numbers, personal names, and house numbers to populate `public_summary_ta/en`.
- **Output**: Writes to `ai_validation` with `confidence` score; never auto-closes or auto-sends external messages without human trigger (except P0 internal alert).

### 6.2 Redis Worker Queues (ARQ / Celery)
| Queue | Concurrency | Jobs |
|---|---|---|
| `outreach_high` | High | WhatsApp/SMS/OTP dispatch, P0 emergency alerts, WeasyPrint MLA Referral PDFs |
| `ai_triage` | Medium | Tamil STT (Whisper/AI4Bharat), LangGraph triage, `pgvector` embedding generation |
| `sla_cron` | Scheduled | Every 15m check `sla_ack_due_at`, `followup_due_at`, generate Escalation Centre items |
| `reports_batch` | Low | Daily 7:00 AM MLA AI Executive Briefing, Weekly/Monthly constituency PDF reports |
