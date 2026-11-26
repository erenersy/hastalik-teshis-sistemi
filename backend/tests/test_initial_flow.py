from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import select

from app.core.database import SessionLocal
from app.models import DoctorSession, Examination


def test_unauthenticated_access(client):
    assert client.get("/api/patients/1").status_code == 401
    assert client.post("/api/patients/search", json={}).status_code == 401


def test_wrong_login_and_origin(client):
    payload = {"username": "doktor", "password": "yanlis"}
    assert client.post("/api/auth/login", json=payload).status_code == 403
    assert (
        client.post(
            "/api/auth/login", json=payload, headers={"Origin": "http://testserver"}
        ).status_code
        == 401
    )


def test_session_cookie_logout_and_revocation(signed_in):
    me = signed_in.get("/api/auth/session")
    assert me.json()["user"]["display_name"] == "Demo Doktor"
    saved_cookie = signed_in.cookies.get("klinik_session")
    assert signed_in.post("/api/auth/logout").status_code == 204
    signed_in.cookies.set("klinik_session", saved_cookie, path="/api")
    assert signed_in.get("/api/auth/session").status_code == 401


def test_cookie_attributes_and_hashed_token(client):
    response = client.post(
        "/api/auth/login",
        json={"username": "doktor", "password": "test-parolasi-123"},
        headers={"Origin": "http://testserver"},
    )
    assert "HttpOnly" in response.headers["set-cookie"]
    assert "SameSite=lax" in response.headers["set-cookie"]
    with SessionLocal() as db:
        session = db.scalar(select(DoctorSession))
        assert session.token_hash != client.cookies.get("klinik_session")


def test_csrf_and_expired_session(signed_in):
    signed_in.headers["x-csrf-token"] = "yanlis"
    assert signed_in.post("/api/patients/search", json={}).status_code == 403
    with SessionLocal() as db:
        session = db.scalar(select(DoctorSession))
        session.expires_at = datetime.now(UTC) - timedelta(seconds=1)
        db.commit()
    assert signed_in.get("/api/auth/session").status_code == 401


def test_patient_create_update_and_persistence(signed_in, patient_data):
    response = signed_in.post("/api/patients", json=patient_data)
    assert response.status_code == 201
    record = response.json()
    assert record["patient_number"] == "HST-000001"
    patient_data["contact"] = "Kurgusal iletişim"
    assert signed_in.put(f"/api/patients/{record['id']}", json=patient_data).status_code == 200
    assert signed_in.get(f"/api/patients/{record['id']}").json()["contact"] == "Kurgusal iletişim"


def test_duplicate_tc_on_create_and_update(signed_in, patient_data):
    assert signed_in.post("/api/patients", json=patient_data).status_code == 201
    assert signed_in.post("/api/patients", json=patient_data).status_code == 409
    second = signed_in.post("/api/patients", json={**patient_data, "national_id": None}).json()
    assert signed_in.put(f"/api/patients/{second['id']}", json=patient_data).status_code == 409
    assert signed_in.get(f"/api/patients/{second['id']}").json()["national_id"] is None


@pytest.mark.parametrize(
    "change,field",
    [
        ({"first_name": "   "}, "first_name"),
        ({"national_id": "123"}, "national_id"),
        ({"national_id": "１１１１１１１１１１１"}, "national_id"),
        ({"birth_date": "2999-01-01"}, "birth_date"),
    ],
)
def test_invalid_patient(signed_in, patient_data, change, field):
    response = signed_in.post("/api/patients", json={**patient_data, **change})
    assert response.status_code == 422
    assert field in response.json()["fields"]


def test_optional_tc_multiple_patients_and_search(signed_in, patient_data):
    for _ in range(21):
        assert (
            signed_in.post("/api/patients", json={**patient_data, "national_id": ""}).status_code
            == 201
        )
    response = signed_in.post("/api/patients/search", json={"query": "AYŞE IŞIK"}).json()
    assert response["total"] == 21 and len(response["items"]) == 20
    assert len(signed_in.post("/api/patients/search", json={"page": 2}).json()["items"]) == 1
    assert signed_in.post("/api/patients/search", json={"query": "%"}).json()["total"] == 0
    assert signed_in.post("/api/patients/search", json={"query": "HST-000001"}).json()["total"] == 1


def test_delete_requires_confirmation_and_protects_examinations(signed_in, patient_data):
    patient = signed_in.post("/api/patients", json=patient_data).json()
    url = f"/api/patients/{patient['id']}"
    assert signed_in.request("DELETE", url, json={"confirmed": False}).status_code == 400
    with SessionLocal() as db:
        db.add(Examination(patient_id=patient["id"], examined_at=datetime.now(UTC)))
        db.commit()
    assert signed_in.request("DELETE", url, json={"confirmed": True}).status_code == 409
    assert signed_in.get(url).json()["examination_count"] == 1
    empty = signed_in.post("/api/patients", json={**patient_data, "national_id": None}).json()
    assert (
        signed_in.request(
            "DELETE", f"/api/patients/{empty['id']}", json={"confirmed": True}
        ).status_code
        == 204
    )


def test_search_tc_in_body_and_cache_control(signed_in, patient_data):
    signed_in.post("/api/patients", json=patient_data)
    response = signed_in.post("/api/patients/search", json={"query": patient_data["national_id"]})
    assert response.json()["total"] == 1
    assert "?" not in str(response.request.url)
    assert response.headers["cache-control"] == "no-store"


def test_not_found(signed_in):
    assert signed_in.get("/api/patients/12345").status_code == 404
