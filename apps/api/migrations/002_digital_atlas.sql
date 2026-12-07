-- Namma Thoguthi MLA BRD v2.0 — Section 22: Constituency Digital Atlas & Public Service Directory Extension
-- PostgreSQL 16 + PostGIS migration (additive; preserves all v1.0 tables)

CREATE TABLE IF NOT EXISTS directory_categories (
    code VARCHAR(40) PRIMARY KEY,
    name_en VARCHAR(120) NOT NULL,
    name_ta VARCHAR(160) NOT NULL
);

CREATE TABLE IF NOT EXISTS facilities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    constituency_id UUID NOT NULL,
    local_body_id UUID,
    category_code VARCHAR(40) NOT NULL REFERENCES directory_categories(code),
    name_en VARCHAR(220) NOT NULL,
    name_ta VARCHAR(260),
    aliases TEXT[] DEFAULT '{}',
    ownership VARCHAR(24) NOT NULL CHECK (ownership IN ('PUBLIC','PRIVATE','AIDED','COOPERATIVE','COMMUNITY')),
    coverage_scope VARCHAR(24) NOT NULL CHECK (coverage_scope IN ('INSIDE_AC','OUTSIDE_REFERRAL','DISTRICT_REFERRAL','UNVALIDATED')),
    verification_status VARCHAR(24) NOT NULL DEFAULT 'CANDIDATE' CHECK (
        verification_status IN ('DRAFT','CANDIDATE','SOURCE_LISTED','FIELD_VERIFIED','PUBLISHED','STALE','SUSPENDED','ARCHIVED')
    ),
    operating_status VARCHAR(32) NOT NULL DEFAULT 'UNVERIFIED',
    geom GEOMETRY(Point, 4326),          -- NULL until verified; never fabricate coordinates (DIR-04)
    geom_accuracy_m INT,
    public_contact VARCHAR(64),          -- Public desk only; never staff personal mobile (DIR-08)
    hours_text VARCHAR(160),             -- NULL until verified
    source_url TEXT NOT NULL,
    source_date DATE NOT NULL,
    verified_by UUID,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS source_evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
    source_system VARCHAR(64) NOT NULL,
    external_id VARCHAR(100),
    source_url TEXT NOT NULL,
    source_date DATE NOT NULL,
    UNIQUE (source_system, external_id)
);

CREATE TABLE IF NOT EXISTS directory_corrections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
    submitted_note TEXT NOT NULL,
    moderation_status VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (moderation_status IN ('PENDING','APPROVED','REJECTED')),
    reviewed_by UUID,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS access_notices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facility_id UUID REFERENCES facilities(id),
    title_en VARCHAR(200) NOT NULL,
    title_ta VARCHAR(240),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('INFO','ADVISORY','CLOSURE')),
    overrides_booking BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    source_ref TEXT NOT NULL,
    published_by UUID,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS import_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_system VARCHAR(80) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'STAGED' CHECK (status IN ('STAGED','VALIDATED','PUBLISHED','FAILED')),
    total_rows INT NOT NULL DEFAULT 0,
    valid_rows INT NOT NULL DEFAULT 0,
    duplicate_rows INT NOT NULL DEFAULT 0,
    rejected_rows INT NOT NULL DEFAULT 0,
    created_by UUID,
    published_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
