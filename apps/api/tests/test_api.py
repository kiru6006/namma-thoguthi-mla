from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)


def test_health() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["pilot"] == "pennagaram-058"


def test_geo_master_pennagaram_count() -> None:
    res = client.get("/api/v1/geo/master")
    assert res.status_code == 200
    data = res.json()
    assert len(data["taluks"]) == 7
    assert len(data["constituencies"]) == 5
    assert len(data["blocks"]) == 10
    assert len(data["local_bodies"]) == 35  # 23 Pennagaram + 10 Eriyur + 2 Town Panchayats


def test_officials_directory_resolve_and_outreach() -> None:
    res = client.get("/api/v1/directory/resolve", params={"category_code": "DRINKING_WATER"})
    assert res.status_code == 200
    body = res.json()
    assert body["recommended_dept"] == "TWAD"
    assert len(body["chain"]) >= 2

    officer_id = body["chain"][0]["id"]
    dispatch = client.post(
        "/api/v1/outreach/dispatch",
        json={
            "officer_id": officer_id,
            "channel": "WHATSAPP",
            "message": "Urgent water supply issue in Koothapadi",
        },
    )
    assert dispatch.status_code == 200
    assert dispatch.json()["delivery_status"] == "SENT"


def test_digital_atlas_and_tourism_safety() -> None:
    cats = client.get("/api/v1/directory/categories")
    assert cats.status_code == 200
    assert len(cats.json()) == 32

    facs = client.get("/api/v1/directory/facilities")
    assert facs.status_code == 200
    assert facs.json()["total"] == 26

    # DIR-14: Trekking without permit is never bookable
    attrs = client.get("/api/v1/tourism/attractions").json()
    trek = next(a for a in attrs if a["experience_type"] == "TREKKING")
    assert trek["bookable"] is False

    # DIR-11: Coverage denominator unknown => coverage_pct is None, not 0
    cov = client.get("/api/v1/admin/directory/coverage").json()
    assert cov["denominator_known"] is False
    assert cov["coverage_pct"] is None


def test_v3_district_251_staging_and_rbac_403() -> None:
    # GEO-01 & GEO-02: 251 raw rows + duplicate Pulikal flagged without auto-dedup
    staging = client.get("/api/geo/staging").json()
    assert staging["total_source_rows"] == 251
    assert staging["duplicate_review_count"] == 2
    assert staging["verified_count"] == 0  # No fabricated verified AC codes

    # GEO-03: Leading-zero string AC codes, other districts rejected
    acs = client.get("/api/geo/constituencies").json()
    assert [a["ac_code"] for a in acs] == ["057", "058", "059", "060", "061"]
    bad = client.get("/api/geo/blocks", params={"ac": "999"})
    assert bad.status_code == 400

    # GEO-06: Candidate mapping never returns verified blocks
    blocks_058 = client.get("/api/geo/blocks", params={"ac": "058"}).json()
    assert blocks_058["verified_blocks"] == []

    # RBAC-01: MLA 058 requesting AC 057 dashboard gets 403 Forbidden
    denied = client.get("/api/dashboard", params={"ac": "057"}, headers={"X-User-Role": "MLA", "X-User-AC": "058"})
    assert denied.status_code == 403
    allowed = client.get("/api/dashboard", params={"ac": "058"}, headers={"X-User-Role": "MLA", "X-User-AC": "058"})
    assert allowed.status_code == 200
