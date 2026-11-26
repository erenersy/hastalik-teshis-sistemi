import os
from datetime import date

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.engine import make_url

# Sadece ayrı TEST_DATABASE_URL üzerinde test edilir; uygulama veritabanı silinmez.
test_url = os.environ.get("TEST_DATABASE_URL", "")
if not test_url:
    raise RuntimeError("Test için ayrı PostgreSQL TEST_DATABASE_URL ayarlayın; README'yi okuyun.")
if not (make_url(test_url).database or "").endswith("_test"):
    raise RuntimeError("Test veritabanı adı _test ile bitmelidir.")
os.environ["DATABASE_URL"] = test_url
os.environ["ALLOWED_ORIGINS"] = '["http://testserver"]'

from app.core.database import SessionLocal, engine  # noqa: E402
from app.core.security import password_hasher  # noqa: E402
from app.main import app  # noqa: E402
from app.models import User  # noqa: E402


@pytest.fixture(autouse=True)
def clean_database():
    with engine.begin() as connection:
        connection.execute(
            text("TRUNCATE sessions, examinations, patients, users RESTART IDENTITY CASCADE")
        )
    with SessionLocal() as db:
        db.add(
            User(
                username="doktor",
                display_name="Demo Doktor",
                password_hash=password_hasher.hash("test-parolasi-123"),
            )
        )
        db.commit()


@pytest.fixture
def client():
    with TestClient(app) as client:
        yield client


@pytest.fixture
def signed_in(client):
    response = client.post(
        "/api/auth/login",
        json={"username": "doktor", "password": "test-parolasi-123"},
        headers={"Origin": "http://testserver"},
    )
    assert response.status_code == 200
    client.headers.update(
        {"Origin": "http://testserver", "X-CSRF-Token": response.json()["csrf_token"]}
    )
    return client


@pytest.fixture
def patient_data():
    return {
        "first_name": "Ayşe",
        "last_name": "Işık",
        "birth_date": str(date(2000, 5, 12)),
        "national_id": "11111111111",
        "contact": "",
    }
