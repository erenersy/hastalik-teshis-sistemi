import argparse
import getpass

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import password_hasher
from app.models import User


def main():
    parser = argparse.ArgumentParser(description="Kurulum sırasında doktor hesabı oluşturur.")
    parser.add_argument("command", choices=["create-doctor"])
    parser.add_argument("--username", required=True)
    parser.add_argument("--name", required=True)
    args = parser.parse_args()
    if not (1 <= len(args.username.strip()) <= 80 and 1 <= len(args.name.strip()) <= 120):
        parser.error("Kullanıcı adı ve doktor adı boş veya çok uzun olamaz.")
    password = getpass.getpass("Parola (en az 12 karakter): ")
    if len(password) < 12 or len(password) > 256:
        parser.error("Parola 12–256 karakter olmalıdır.")
    if password != getpass.getpass("Parola tekrar: "):
        parser.error("Parolalar eşleşmiyor.")
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.username == args.username.strip())):
            parser.error("Bu kullanıcı adı zaten kayıtlı.")
        db.add(
            User(
                username=args.username.strip(),
                display_name=args.name.strip(),
                password_hash=password_hasher.hash(password),
            )
        )
        db.commit()
    print("Doktor hesabı oluşturuldu.")


if __name__ == "__main__":
    main()
