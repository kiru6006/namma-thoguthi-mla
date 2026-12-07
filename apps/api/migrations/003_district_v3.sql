-- Namma Thoguthi MLA — BRD v3.0 Dharmapuri 5-AC District Deployment Migration
-- Additive migration preserving all v1.0 & v2.0 tables.

CREATE TABLE IF NOT EXISTS panchayat_staging (
    seed_id VARCHAR(24) PRIMARY KEY,
    seed_order INT NOT NULL,
    user_serial INT,
    district VARCHAR(60) NOT NULL CHECK (district = 'Dharmapuri'),
    block VARCHAR(80) NOT NULL,
    panchayat_name VARCHAR(160) NOT NULL,
    user_supplied_name VARCHAR(160),
    lgd_code VARCHAR(24),                   -- NULL until officially verified; never fabricated
    verified_ac_code VARCHAR(10),           -- '057'..'061' ONLY after reviewer verification
    candidate_ac_code VARCHAR(10),          -- Research hint only; NEVER grants access or routes cases
    ac_mapping_status VARCHAR(24) NOT NULL DEFAULT 'unmapped'
        CHECK (ac_mapping_status IN ('unmapped','candidate_only','verified','split_verified','conflict_review')),
    duplicate_flag BOOLEAN NOT NULL DEFAULT FALSE,
    review_note TEXT DEFAULT '',
    source_url TEXT NOT NULL,
    source_last_updated DATE,
    reviewed_by UUID,
    reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS electoral_coverage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unit_id VARCHAR(64) NOT NULL,           -- local_body / habitation / ward internal ID
    ac_code VARCHAR(10) NOT NULL CHECK (ac_code IN ('057','058','059','060','061')),
    coverage_type VARCHAR(16) NOT NULL CHECK (coverage_type IN ('FULL','PARTIAL')),
    boundary_version VARCHAR(40) NOT NULL,
    source_ref TEXT NOT NULL,
    effective_from DATE NOT NULL,
    effective_to DATE,
    verification_state VARCHAR(24) NOT NULL DEFAULT 'PENDING'
        CHECK (verification_state IN ('PENDING','VERIFIED','REJECTED')),
    reviewer_id UUID,
    reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS user_role_scope (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    role_code VARCHAR(32) NOT NULL,
    ac_code VARCHAR(10) CHECK (ac_code IN ('057','058','059','060','061') OR ac_code IS NULL),
    is_district_wide BOOLEAN NOT NULL DEFAULT FALSE,
    granted_by UUID,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS location_review_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_ref VARCHAR(40) NOT NULL,
    claimed_ac_code VARCHAR(10),
    seed_id VARCHAR(24) REFERENCES panchayat_staging(seed_id),
    raw_location_text TEXT,
    reason VARCHAR(80) NOT NULL,            -- e.g. 'UNMAPPED_PANCHAYAT', 'CANDIDATE_ONLY_NOT_VERIFIED', 'DUPLICATE_PULIKAL'
    status VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ASSIGNED','REJECTED')),
    assigned_ac_code VARCHAR(10) CHECK (assigned_ac_code IN ('057','058','059','060','061')),
    reviewed_by UUID,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
