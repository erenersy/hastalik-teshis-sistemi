import hashlib
import secrets
from datetime import UTC, datetime

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from fastapi import Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.models import DoctorSession

password_hasher = PasswordHasher()
# Olmayan kullanıcıda da parola özeti doğrulanarak belirgin zaman farkı azaltılır.
DUMMY_HASH = password_hasher.hash(secrets.token_urlsafe(32))


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return password_hasher.verify(hashed, password)
    except (VerificationError, InvalidHashError):
        return False


def require_origin(request: Request):
    if request.headers.get("origin") not in get_settings().allowed_origins:
        raise HTTPException(403, "İstek kaynağı doğrulanamadı. Sayfayı yeniden açın.")


def current_session(request: Request, db: Session = Depends(get_db)) -> DoctorSession:
    token = request.cookies.get(get_settings().cookie_name)
    if not token:
        raise HTTPException(401, "Devam etmek için giriş yapın.")
    session = db.scalar(select(DoctorSession).where(DoctorSession.token_hash == token_hash(token)))
    if not session or session.expires_at <= datetime.now(UTC):
        raise HTTPException(401, "Oturumunuz sona erdi. Yeniden giriş yapın.")
    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        require_origin(request)
        csrf = request.headers.get("x-csrf-token", "")
        if not secrets.compare_digest(csrf, session.csrf_token):
            raise HTTPException(403, "İstek doğrulanamadı. Sayfayı yenileyip yeniden deneyin.")
    return session
