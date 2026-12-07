from __future__ import annotations

import json
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Header, HTTPException, Query
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parents[4]
STAGING_PATH = ROOT_DIR / "data" / "seed" / "Dharmapuri_Panchayat_Master_v3.0.json"

with STAGING_PATH.open("r", encoding="utf-8") as f:
    RAW_STAGING: list[dict[str, Any]] = json.load(f)

# Detect exact duplicate (block, panchayat_name) rows (e.g. Pulikal in Karimangalam) without auto-deduplicating (GEO-02)
_pair_counts = Counter((r["block"].lower(), r["panchayat_name"].lower()) for r in RAW_STAGING)
PANCHAYAT_STAGING: list[dict[str, Any]] = [
    {
        **r,
        "duplicate_flag": _pair_counts[(r["block"].lower(), r["panchayat_name"].lower())] > 1,
    }
    for r in RAW_STAGING
]

VALID_ACS: list[dict[str, str]] = [
    {"ac_code": "057", "name_en": "Palacode", "name_ta": "பாலக்கோடு"},
    {"ac_code": "058", "name_en": "Pennagaram", "name_ta": "பென்னாகரம்"},
    {"ac_code": "059", "name_en": "Dharmapuri", "name_ta": "தருமபுரி"},
    {"ac_code": "060", "name_en": "Pappireddipatti", "name_ta": "பாப்பிரெட்டிப்பட்டி"},
    {"ac_code": "061", "name_en": "Harur (SC)", "name_ta": "அரூர் (தனி)"},
]
VALID_AC_CODES = {a["ac_code"] for a in VALID_ACS}

URBAN_LOCAL_BODIES: list[dict[str, Any]] = [
    {"id": "ulb-mun-dharmapuri", "type": "MUNICIPALITY", "name_en": "Dharmapuri Municipality", "name_ta": "தருமபுரி நகராட்சி", "candidate_ac_code": "059", "verified_ac_code": None},
    {"id": "ulb-mun-harur", "type": "MUNICIPALITY", "name_en": "Harur Municipality", "name_ta": "அரூர் நகராட்சி", "candidate_ac_code": "061", "verified_ac_code": None},
    {"id": "ulb-tp-pennagaram", "type": "TOWN_PANCHAYAT", "name_en": "Pennagaram Town Panchayat", "name_ta": "பென்னாகரம் பேரூராட்சி", "candidate_ac_code": "058", "verified_ac_code": None},
    {"id": "ulb-tp-papparapatti", "type": "TOWN_PANCHAYAT", "name_en": "Papparapatti Town Panchayat", "name_ta": "பாப்பாரப்பட்டி பேரூராட்சி", "candidate_ac_code": "058", "verified_ac_code": None},
    {"id": "ulb-tp-palacode", "type": "TOWN_PANCHAYAT", "name_en": "Palacode Town Panchayat", "name_ta": "பாலக்கோடு பேரூராட்சி", "candidate_ac_code": "057", "verified_ac_code": None},
    {"id": "ulb-tp-karimangalam", "type": "TOWN_PANCHAYAT", "name_en": "Karimangalam Town Panchayat", "name_ta": "காரிமங்கலம் பேரூராட்சி", "candidate_ac_code": "057", "verified_ac_code": None},
    {"id": "ulb-tp-marandahalli", "type": "TOWN_PANCHAYAT", "name_en": "Marandahalli Town Panchayat", "name_ta": "மாரண்டஹள்ளி பேரூராட்சி", "candidate_ac_code": "057", "verified_ac_code": None},
    {"id": "ulb-tp-kadathur", "type": "TOWN_PANCHAYAT", "name_en": "Kadathur Town Panchayat", "name_ta": "கடத்தூர் பேரூராட்சி", "candidate_ac_code": "060", "verified_ac_code": None},
    {"id": "ulb-tp-kambainallur", "type": "TOWN_PANCHAYAT", "name_en": "Kambainallur Town Panchayat", "name_ta": "கம்பைநல்லூர் பேரூராட்சி", "candidate_ac_code": "061", "verified_ac_code": None},
    {"id": "ulb-tp-pappireddipatti", "type": "TOWN_PANCHAYAT", "name_en": "Pappireddipatti Town Panchayat", "name_ta": "பாப்பிரெட்டிப்பட்டி பேரூராட்சி", "candidate_ac_code": "060", "verified_ac_code": None},
    {"id": "ulb-tp-bommidi", "type": "TOWN_PANCHAYAT", "name_en": "Bommidi Town Panchayat", "name_ta": "பொம்மிடி பேரூராட்சி", "candidate_ac_code": "060", "verified_ac_code": None},
]

GEO_AUDIT_LOG: list[dict[str, Any]] = []

router = APIRouter(prefix="/api", tags=["district-v3"])


class GeoReviewDecision(BaseModel):
    seed_id: str
    verified_ac_code: str | None = Field(default=None, pattern="^(057|058|059|060|061)$")
    lgd_code: str | None = None
    review_note: str = Field(..., min_length=3)
    approve: bool = True


def _enforce_ac_scope(ac: str, user_role: str, user_ac: str) -> None:
    if ac != "ALL" and ac not in VALID_AC_CODES:
        raise HTTPException(status_code=400, detail="Only Dharmapuri ACs (057-061) are valid")
    # RBAC-01: MLA / MLA_OFFICE strictly locked to their authorised AC
    if user_role in ("MLA", "MLA_OFFICE") and ac != user_ac:
        GEO_AUDIT_LOG.insert(
            0,
            {
                "action": "ACCESS_DENIED_CROSS_AC",
                "role": user_role,
                "user_ac": user_ac,
                "requested_ac": ac,
                "at": datetime.now(timezone.utc).isoformat(),
            },
        )
        raise HTTPException(status_code=403, detail=f"Forbidden: {user_role} ({user_ac}) cannot access AC {ac}")


@router.get("/me/contexts")
def get_my_contexts(
    x_user_role: str = Header(default="CITIZEN"),
    x_user_ac: str = Header(default="058"),
) -> dict[str, Any]:
    role = x_user_role.upper()
    if role in ("MLA", "MLA_OFFICE"):
        allowed = [a for a in VALID_ACS if a["ac_code"] == x_user_ac]
    elif role == "DISTRICT_ADMIN":
        allowed = VALID_ACS
    else:
        allowed = VALID_ACS
    return {
        "district": "Dharmapuri",
        "role": role,
        "can_view_district_aggregate": role == "DISTRICT_ADMIN",
        "allowed_constituencies": allowed,
    }


@router.get("/geo/constituencies")
def get_district_constituencies() -> list[dict[str, str]]:
    return VALID_ACS


@router.get("/geo/staging")
def get_panchayat_staging(
    block: str | None = Query(default=None),
    duplicates_only: bool = Query(default=False),
) -> dict[str, Any]:
    rows = PANCHAYAT_STAGING
    if block:
        rows = [r for r in rows if r["block"].lower() == block.lower()]
    if duplicates_only:
        rows = [r for r in rows if r["duplicate_flag"]]
    return {
        "total_source_rows": len(PANCHAYAT_STAGING),
        "filtered_count": len(rows),
        "duplicate_review_count": sum(1 for r in PANCHAYAT_STAGING if r["duplicate_flag"]),
        "verified_count": sum(1 for r in PANCHAYAT_STAGING if r["verified_ac_code"] is not None),
        "urban_local_bodies": URBAN_LOCAL_BODIES,
        "rows": rows,
    }


@router.get("/geo/blocks")
def get_verified_blocks(ac: str = Query(...)) -> dict[str, Any]:
    if ac not in VALID_AC_CODES:
        raise HTTPException(status_code=400, detail="Only Dharmapuri ACs (057-061) allowed")
    # GEO-06: Only return blocks with VERIFIED electoral coverage; never leak candidate hints as verified
    verified_blocks = sorted({r["block"] for r in PANCHAYAT_STAGING if r["verified_ac_code"] == ac})
    return {"ac_code": ac, "verified_blocks": verified_blocks, "crosswalk_verified": len(verified_blocks) > 0}


@router.get("/geo/search")
def search_district_geo(q: str = Query(..., min_length=1)) -> dict[str, Any]:
    needle = q.strip().lower()
    rural = [
        r
        for r in PANCHAYAT_STAGING
        if needle in r["panchayat_name"].lower()
        or needle in r["block"].lower()
        or (r.get("user_supplied_name") and needle in r["user_supplied_name"].lower())
    ]
    urban = [
        u
        for u in URBAN_LOCAL_BODIES
        if needle in u["name_en"].lower() or needle in u["name_ta"].lower()
    ]
    return {"query": q, "rural_matches": rural[:50], "urban_matches": urban}


@router.get("/dashboard")
def get_scoped_dashboard(
    ac: str = Query(default="058"),
    x_user_role: str = Header(default="MLA"),
    x_user_ac: str = Header(default="058"),
) -> dict[str, Any]:
    _enforce_ac_scope(ac, x_user_role.upper(), x_user_ac)
    return {
        "district": "Dharmapuri",
        "ac_code": ac,
        "role": x_user_role.upper(),
        "verified_panchayats_in_scope": sum(
            1 for r in PANCHAYAT_STAGING if (ac == "ALL" and r["verified_ac_code"]) or r["verified_ac_code"] == ac
        ),
        "staging_rows_district_total": len(PANCHAYAT_STAGING),
    }


@router.post("/admin/geo/review")
def review_panchayat_mapping(
    payload: GeoReviewDecision,
    x_user_role: str = Header(default="DISTRICT_ADMIN"),
) -> dict[str, Any]:
    if x_user_role.upper() != "DISTRICT_ADMIN":
        raise HTTPException(status_code=403, detail="Only DISTRICT_ADMIN can approve geographic mappings")
    row = next((r for r in PANCHAYAT_STAGING if r["seed_id"] == payload.seed_id), None)
    if not row:
        raise HTTPException(status_code=404, detail="Staging row not found")
    if payload.approve and payload.verified_ac_code:
        row["verified_ac_code"] = payload.verified_ac_code
        row["ac_mapping_status"] = "verified"
        if payload.lgd_code:
            row["lgd_code"] = payload.lgd_code
    else:
        row["ac_mapping_status"] = "conflict_review"
    row["review_note"] = payload.review_note
    GEO_AUDIT_LOG.insert(
        0,
        {
            "action": "GEO_MAPPING_REVIEWED",
            "seed_id": payload.seed_id,
            "verified_ac_code": row["verified_ac_code"],
            "note": payload.review_note,
            "at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return row
