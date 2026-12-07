from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parents[4]
ATLAS_PATH = ROOT_DIR / "data" / "seed" / "atlas_seed.json"

with ATLAS_PATH.open("r", encoding="utf-8") as f:
    ATLAS_SEED = json.load(f)

FACILITIES: list[dict[str, Any]] = list(ATLAS_SEED["facilities"])
CORRECTIONS: list[dict[str, Any]] = []
ACCESS_NOTICES: list[dict[str, Any]] = []
IMPORT_BATCHES: dict[str, dict[str, Any]] = {}

router = APIRouter(prefix="/api/v1", tags=["digital-atlas"])


class CorrectionCreate(BaseModel):
    note: str = Field(..., min_length=5, max_length=1000)
    field_name: str = "general"


class AccessNoticeCreate(BaseModel):
    facility_id: str
    title_en: str
    severity: str = Field(..., pattern="^(INFO|ADVISORY|CLOSURE)$")
    source_ref: str


class ImportStageRequest(BaseModel):
    source_system: str
    rows: list[dict[str, Any]]


@router.get("/directory/categories")
def get_directory_categories() -> list[dict[str, Any]]:
    return ATLAS_SEED["categories"]


@router.get("/directory/facilities")
def list_facilities(
    q: str | None = Query(default=None),
    category_code: str | None = Query(default=None),
    local_body_id: str | None = Query(default=None),
    ownership: str | None = Query(default=None),
    verified_only: bool = Query(default=False),
) -> dict[str, Any]:
    items = FACILITIES
    if category_code:
        items = [f for f in items if f["category_code"] == category_code.upper()]
    if local_body_id:
        items = [f for f in items if f["local_body_id"] == local_body_id]
    if ownership:
        items = [f for f in items if f["ownership"] == ownership.upper()]
    if verified_only:
        items = [f for f in items if f["verification_status"] in ("FIELD_VERIFIED", "PUBLISHED")]
    if q:
        needle = q.lower()
        items = [
            f
            for f in items
            if needle in f["name_en"].lower()
            or needle in f["name_ta"].lower()
            or any(needle in a.lower() for a in f.get("aliases", []))
        ]
    return {"total": len(items), "items": items}


@router.get("/directory/facilities/{facility_id}")
def get_facility_detail(facility_id: str) -> dict[str, Any]:
    fac = next((f for f in FACILITIES if f["id"] == facility_id), None)
    if not fac:
        raise HTTPException(status_code=404, detail="Facility not found")
    notices = [n for n in ACCESS_NOTICES if n["facility_id"] == facility_id and n["is_active"]]
    return {**fac, "active_notices": notices}


@router.post("/directory/facilities/{facility_id}/corrections")
def submit_correction(facility_id: str, payload: CorrectionCreate) -> dict[str, Any]:
    fac = next((f for f in FACILITIES if f["id"] == facility_id), None)
    if not fac:
        raise HTTPException(status_code=404, detail="Facility not found")
    # DIR-18: Enters moderation queue; never directly overwrites master record
    rec = {
        "id": str(uuid4()),
        "facility_id": facility_id,
        "field_name": payload.field_name,
        "note": payload.note,
        "moderation_status": "PENDING",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    CORRECTIONS.insert(0, rec)
    return rec


@router.get("/tourism/attractions")
def list_attractions() -> list[dict[str, Any]]:
    result = []
    for a in ATLAS_SEED["attractions"]:
        closures = [
            n
            for n in ACCESS_NOTICES
            if n["facility_id"] == a["facility_id"] and n["is_active"] and n["severity"] == "CLOSURE"
        ]
        # DIR-13 & DIR-14: Closure overrides listing & disables booking; trekking without permit never bookable
        bookable = False if closures or (a["permit_required"] and not a["permit_verified"]) else a["bookable"]
        result.append(
            {
                **a,
                "bookable": bookable,
                "access_status": "CLOSED_BY_AUTHORITY" if closures else a["access_status"],
                "active_notices": closures,
            }
        )
    return result


@router.get("/produce/market-prices")
def list_market_prices() -> dict[str, Any]:
    return {"produce_taxonomy": ATLAS_SEED["produce_catalog"], "prices": ATLAS_SEED["market_prices_demo"]}


@router.get("/organisations")
def list_organisations() -> list[dict[str, Any]]:
    # DIR-16: Hide public contact unless consent_recorded is True
    return [
        {**o, "public_contact": o["public_contact"] if o.get("consent_recorded") else None}
        for o in ATLAS_SEED["organisations"]
    ]


@router.get("/admin/directory/coverage")
def get_directory_coverage() -> dict[str, Any]:
    inside = [f for f in FACILITIES if f["coverage_scope"] == "INSIDE_AC"]
    outside = [f for f in FACILITIES if f["coverage_scope"] == "OUTSIDE_REFERRAL"]
    return {
        "inside_ac_listed": len(inside),
        "outside_ac_referrals": len(outside),
        "verified_count": len([f for f in inside if f["verification_status"] in ("FIELD_VERIFIED", "PUBLISHED")]),
        "denominator_known": False,  # DIR-11: Never fabricate 0% when denominator is unknown
        "coverage_pct": None,
        "pending_corrections": len([c for c in CORRECTIONS if c["moderation_status"] == "PENDING"]),
    }


@router.post("/admin/imports")
def stage_import(payload: ImportStageRequest) -> dict[str, Any]:
    batch_id = str(uuid4())
    batch = {
        "id": batch_id,
        "source_system": payload.source_system,
        "status": "STAGED",
        "rows": payload.rows,
        "valid_rows": 0,
        "duplicate_rows": 0,
        "rejected_rows": 0,
    }
    IMPORT_BATCHES[batch_id] = batch
    return batch


@router.post("/admin/imports/{batch_id}/validate")
def validate_import(batch_id: str) -> dict[str, Any]:
    batch = IMPORT_BATCHES.get(batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Import batch not found")
    existing_names = {f["name_en"].lower() for f in FACILITIES}
    valid, dups, rejected = 0, 0, 0
    for r in batch["rows"]:
        if not r.get("name_en") or not r.get("category_code") or not r.get("source_url"):
            rejected += 1
        elif r["name_en"].lower() in existing_names:
            dups += 1
        else:
            valid += 1
    batch.update({"status": "VALIDATED", "valid_rows": valid, "duplicate_rows": dups, "rejected_rows": rejected})
    return batch


@router.post("/admin/imports/{batch_id}/publish")
def publish_import(batch_id: str) -> dict[str, Any]:
    batch = IMPORT_BATCHES.get(batch_id)
    if not batch or batch["status"] != "VALIDATED":
        raise HTTPException(status_code=400, detail="Batch must be validated before atomic publish")
    if batch["rejected_rows"] > 0:
        # DIR-07: Failed/rejected rows block blind publish
        raise HTTPException(status_code=409, detail="Resolve rejected rows before publishing")
    batch["status"] = "PUBLISHED"
    return batch


@router.post("/admin/facilities/{facility_id}/verify")
def verify_facility(facility_id: str) -> dict[str, Any]:
    fac = next((f for f in FACILITIES if f["id"] == facility_id), None)
    if not fac:
        raise HTTPException(status_code=404, detail="Facility not found")
    fac["verification_status"] = "FIELD_VERIFIED"
    fac["verified_at"] = datetime.now(timezone.utc).isoformat()
    return fac


@router.post("/admin/access-notices")
def publish_access_notice(payload: AccessNoticeCreate) -> dict[str, Any]:
    notice = {
        "id": str(uuid4()),
        **payload.model_dump(),
        "is_active": True,
        "published_at": datetime.now(timezone.utc).isoformat(),
    }
    ACCESS_NOTICES.insert(0, notice)
    return notice
