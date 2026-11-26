import secrets
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import (
    DUMMY_HASH,
    current_session,
    password_hasher,
    require_origin,
    token_hash,
    verify_password,
)
from app.models import DoctorSession, User

router = APIRouter(prefix="/auth", tags=["Oturum"])


class LoginInput(BaseModel):
    username: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=1, max_length=256)


def session_output(session: DoctorSession):
    return {
        "user": {"id": session.user.id, "display_name": session.user.display_name},
        "csrf_token": session.csrf_token,
    }


@router.post("/login", dependencies=[Depends(require_origin)])
def login_user(
    data: LoginInput, request: Request, response: Response, db: Session = Depends(get_db)
):
    user = db.scalar(select(User).where(User.username == data.username.strip()))
    valid = verify_password(data.password, user.password_hash if user else DUMMY_HASH)
    if not user or not valid:
        raise HTTPException(401, "Kullanıcı adı veya parola hatalı.")
    settings = get_settings()
    # Aynı tarayıcıdaki eski oturum login sırasında iptal edilir.
    old = request.cookies.get(settings.cookie_name)
    if old:
        db.execute(delete(DoctorSession).where(DoctorSession.token_hash == token_hash(old)))
    db.execute(delete(DoctorSession).where(DoctorSession.expires_at <= datetime.now(UTC)))
    if password_hasher.check_needs_rehash(user.password_hash):
        user.password_hash = password_hasher.hash(data.password)
    token = secrets.token_urlsafe(32)
    session = DoctorSession(
        user=user,
        token_hash=token_hash(token),
        csrf_token=secrets.token_urlsafe(32),
        expires_at=datetime.now(UTC) + timedelta(minutes=settings.session_minutes),
    )
    db.add(session)
    db.commit()
    response.set_cookie(
        settings.cookie_name,
        token,
        max_age=settings.session_minutes * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/api",
    )
    return session_output(session)


@router.get("/session")
def get_session(session: DoctorSession = Depends(current_session)):
    return session_output(session)


@router.post("/logout", status_code=204)
def logout_user(
    response: Response,
    session: DoctorSession = Depends(current_session),
    db: Session = Depends(get_db),
):
    db.delete(session)
    db.commit()
    response.delete_cookie(get_settings().cookie_name, path="/api")
