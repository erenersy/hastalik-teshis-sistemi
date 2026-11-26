from fastapi import HTTPException
from sqlalchemy import String, cast, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Examination, Patient
from app.schemas.patients import PatientInput, PatientOut, PatientPage, PatientSearch


def find_patient(db: Session, patient_id: int, *, lock=False) -> Patient:
    stmt = select(Patient).where(Patient.id == patient_id)
    if lock:
        stmt = stmt.with_for_update()
    patient = db.scalar(stmt)
    if not patient:
        raise HTTPException(404, "Hasta kaydı bulunamadı.")
    return patient


def patient_output(db: Session, patient: Patient) -> PatientOut:
    count = db.scalar(select(func.count()).where(Examination.patient_id == patient.id))
    return PatientOut.model_validate(patient).model_copy(update={"examination_count": count})


def commit_patient(db: Session):
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "Bu T.C. numarasıyla kayıtlı hasta var.") from exc


def create_patient(db: Session, data: PatientInput) -> PatientOut:
    patient = Patient(**data.model_dump())
    db.add(patient)
    commit_patient(db)
    return patient_output(db, patient)


def list_patients(db: Session, data: PatientSearch) -> PatientPage:
    criteria = []
    if data.query:
        # '%' ve '_' kullanıcı aramasında SQL jokeri değil, düz karakterdir.
        pattern = (
            "%" + data.query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
        )

        # PostgreSQL'deki locale'den bağımsız Türkçe I/İ eşlemesi.
        def normalized(column):
            return func.lower(func.translate(column, "Iİ", "ıi"))

        query = data.query.replace("I", "ı").replace("İ", "i").lower()
        name_pattern = (
            "%" + query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
        )
        full_name = Patient.first_name + " " + Patient.last_name
        criteria = [
            or_(
                normalized(full_name).like(name_pattern, escape="\\"),
                Patient.national_id.like(pattern, escape="\\"),
                ("HST-" + func.lpad(cast(Patient.id, String), 6, "0")).ilike(pattern, escape="\\"),
                cast(Patient.id, String) == data.query,
            )
        ]
    total = db.scalar(select(func.count()).select_from(Patient).where(*criteria))
    counts = (
        select(Examination.patient_id, func.count().label("count"))
        .group_by(Examination.patient_id)
        .subquery()
    )
    rows = db.execute(
        select(Patient, func.coalesce(counts.c.count, 0))
        .outerjoin(counts, counts.c.patient_id == Patient.id)
        .where(*criteria)
        .order_by(Patient.created_at.desc(), Patient.id.desc())
        .offset((data.page - 1) * 20)
        .limit(20)
    ).all()
    return PatientPage(
        items=[
            PatientOut.model_validate(p).model_copy(update={"examination_count": n})
            for p, n in rows
        ],
        total=total,
        page=data.page,
    )


def update_patient(db: Session, patient_id: int, data: PatientInput) -> PatientOut:
    patient = find_patient(db, patient_id, lock=True)
    for key, value in data.model_dump().items():
        setattr(patient, key, value)
    commit_patient(db)
    return patient_output(db, patient)


def delete_patient(db: Session, patient_id: int, confirmed: bool):
    if not confirmed:
        raise HTTPException(400, "Hasta silme işlemi onaylanmalıdır.")
    patient = find_patient(db, patient_id, lock=True)
    if db.scalar(select(Examination.id).where(Examination.patient_id == patient_id).limit(1)):
        raise HTTPException(409, "Hastanın muayene geçmişi bulunduğu için kayıt silinemiyor.")
    db.delete(patient)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "Hastaya bağlı muayene bulunduğu için kayıt silinemiyor.") from exc
