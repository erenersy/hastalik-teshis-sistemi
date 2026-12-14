import json
import os

import uvicorn
from alembic.command import upgrade
from alembic.config import Config
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert


def configure_environment():
    database_url = os.environ["DATABASE_URL"]
    if database_url.startswith(("postgresql://", "postgres://")):
        os.environ["DATABASE_URL"] = "postgresql+psycopg://" + database_url.split("://", 1)[1]

    external_url = os.environ["RENDER_EXTERNAL_URL"]
    os.environ.setdefault("ALLOWED_ORIGINS", json.dumps([external_url.rstrip("/")]))


def create_demo_doctor(password: str):
    from app.core.database import SessionLocal
    from app.core.security import password_hasher
    from app.models import User

    with SessionLocal.begin() as db:
        if db.scalar(select(User.id).where(User.username == "demo")) is not None:
            return
        db.execute(
            insert(User)
            .values(
                username="demo",
                display_name="Demo Doktoru",
                password_hash=password_hasher.hash(password),
            )
            .on_conflict_do_nothing(index_elements=[User.username])
        )


def main():
    configure_environment()
    password = os.environ.pop("DEMO_DOCTOR_PASSWORD", "")
    if password and not 12 <= len(password) <= 256:
        raise ValueError("DEMO_DOCTOR_PASSWORD 12–256 karakter olmalıdır.")

    upgrade(Config("alembic.ini"), "head")
    if password:
        create_demo_doctor(password)

    uvicorn.run("app.render_app:app", host="0.0.0.0", port=int(os.environ.get("PORT", "10000")))


if __name__ == "__main__":
    main()
