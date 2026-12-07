from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from src.modules.ai_governance import triage_complaint
from src.modules.digital_atlas import router as atlas_router
from src.modules.district_v3 import router as district_v3_router

ROOT_DIR = Path(__file__).resolve().parents[3]
SEED_DIR = ROOT_DIR / "data" / "seed"


def _load_seed(name: str) -> Any:
    path = SEED_DIR / name
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


GEO_DATA = _load_seed("geo_master.json")
CATEGORIES_DATA = _load_seed("categories.json")
OFFICIALS_DATA = _load_seed("officials_directory.json")

# In-memory store for dev/test; SQLAlchemy/PostgreSQL session replaces in production deployment
COMPLAINTS_STORE: dict[str, dict[str, Any]] = {}
OUTREACH_LOGS: list[dict[str, Any]] = []

app = FastAPI(
    title="Namma Thoguthi MLA API",
    version="0.1.0",
    description="Pennagaram MLA Digital Governance & Constituency Intelligence Platform",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(atlas_router)
app.include_router(district_v3_router)


class ComplaintCreate(BaseModel):
    constituency_id: str = "ac-058"
    local_body_id: str
    habitation: str
    category_code: str
    request_type: str = "COMPLAINT"
    description_ta: str = ""
    description_en: str = ""
    citizen_name: str | None = None
    citizen_mobile: str | None = None
    affected_people_est: int | None = None
    is_confidential: bool = False
    facility_id: str | None = None
    asset_id: str | None = None


class OutreachDispatchRequest(BaseModel):
    complaint_id: str | None = None
    officer_id: str
    channel: str = Field(..., pattern="^(CALL|WHATSAPP|SMS|EMAIL|PDF_LETTER|IN_APP)$")
    message: str
    call_outcome: str | None = None
    followup_hours: int = 24


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "namma-thoguthi-mla-api", "district": "dharmapuri", "pilot": "pennagaram-058"}


class AiTriageRequest(BaseModel):
    text: str


@app.post("/api/v1/ai/triage")
def ai_triage_endpoint(payload: AiTriageRequest) -> dict[str, Any]:
    return triage_complaint(payload.text)


@app.get("/api/v1/geo/master")
def get_geo_master() -> dict[str, Any]:
    return GEO_DATA


@app.get("/api/v1/categories")
def get_categories() -> list[dict[str, Any]]:
    return CATEGORIES_DATA


@app.get("/api/v1/directory/officials")
def list_officials(
    dept_code: str | None = Query(default=None),
    q: str | None = Query(default=None),
) -> dict[str, Any]:
    officials = OFFICIALS_DATA["officials"]
    if dept_code:
        officials = [o for o in officials if o["dept_code"] == dept_code.upper()]
    if q:
        needle = q.lower()
        officials = [
            o
            for o in officials
            if needle in o["full_name_en"].lower()
            or needle in o["designation_en"].lower()
            or needle in o["jurisdiction_name"].lower()
            or needle in o["dept_code"].lower()
            or needle in o.get("designation_ta", "").lower()
        ]
    return {"departments": OFFICIALS_DATA["departments"], "officials": officials}


@app.get("/api/v1/directory/resolve")
def resolve_officials(
    category_code: str,
    local_body_id: str | None = None,
) -> dict[str, Any]:
    cat = next((c for c in CATEGORIES_DATA if c["code"] == category_code.upper()), None)
    if not cat:
        raise HTTPException(status_code=404, detail="Unknown category_code")
    dept_code = cat["dept_code"]
    primary = [o for o in OFFICIALS_DATA["officials"] if o["dept_code"] == dept_code]
    supervisors = [
        o for o in OFFICIALS_DATA["officials"] if o["dept_code"] in ("DRDA", "REVENUE", "COLLECTORATE") and o["tier"] >= 2
    ]
    chain = sorted(primary, key=lambda x: x["tier"]) + sorted(supervisors[:2], key=lambda x: x["tier"])
    return {
        "category_code": category_code,
        "local_body_id": local_body_id,
        "recommended_dept": dept_code,
        "chain": chain,
    }


@app.post("/api/v1/outreach/dispatch")
def dispatch_outreach(payload: OutreachDispatchRequest) -> dict[str, Any]:
    officer = next((o for o in OFFICIALS_DATA["officials"] if o["id"] == payload.officer_id), None)
    if not officer:
        raise HTTPException(status_code=404, detail="Officer not found")
    log = {
        "id": str(uuid4()),
        "complaint_id": payload.complaint_id,
        "officer_id": officer["id"],
        "officer_name": officer["full_name_en"],
        "designation": officer["designation_en"],
        "dept_code": officer["dept_code"],
        "channel": payload.channel,
        "message_snapshot": payload.message,
        "call_outcome": payload.call_outcome,
        "delivery_status": "LOGGED_CALL" if payload.channel == "CALL" else "SENT",
        "followup_hours": payload.followup_hours,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    OUTREACH_LOGS.insert(0, log)
    return log


@app.get("/api/v1/outreach/logs")
def get_outreach_logs(complaint_id: str | None = None) -> list[dict[str, Any]]:
    if complaint_id:
        return [l for l in OUTREACH_LOGS if l["complaint_id"] == complaint_id]
    return OUTREACH_LOGS


@app.post("/api/v1/complaints")
def create_complaint(payload: ComplaintCreate) -> dict[str, Any]:
    seq = len(COMPLAINTS_STORE) + 125
    ref_no = f"PN-058-2026-{seq:06d}"
    tracking_code = uuid4().hex[:6].upper()
    record = {
        "id": str(uuid4()),
        "reference_no": ref_no,
        "tracking_code": tracking_code,
        "status": "REGISTERED",
        "priority": next(
            (c["default_priority"] for c in CATEGORIES_DATA if c["code"] == payload.category_code),
            "P2",
        ),
        **payload.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    COMPLAINTS_STORE[ref_no] = record
    return record


@app.get("/api/v1/complaints/track")
def track_complaint(reference_no: str, tracking_code: str) -> dict[str, Any]:
    rec = COMPLAINTS_STORE.get(reference_no)
    if not rec or rec["tracking_code"] != tracking_code.upper():
        raise HTTPException(status_code=404, detail="Complaint not found or invalid tracking code")
    return {
        "reference_no": rec["reference_no"],
        "status": rec["status"],
        "priority": rec["priority"],
        "category_code": rec["category_code"],
        "local_body_id": rec["local_body_id"],
        "habitation": rec["habitation"],
        "created_at": rec["created_at"],
    }
