from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Examination
from app.schemas.examinations import (
    ExaminationInput,
    ExaminationOut,
    ExaminationPage,
)
from app.services.patients import find_patient


def create_examination(
    db: Session,
    patient_id: int,
    data: ExaminationInput,
) -> ExaminationOut:
    find_patient(db, patient_id, lock=True)

    examination = Examination(
        patient_id=patient_id,
        **data.model_dump(),
    )

    db.add(examination)
    db.commit()
    db.refresh(examination)

    return ExaminationOut.model_validate(examination)


def get_patient_history(
    db: Session,
    patient_id: int,
    page: int = 1,
) -> ExaminationPage:
    find_patient(db, patient_id)

    criteria = Examination.patient_id == patient_id

    total = db.scalar(
        select(func.count())
        .select_from(Examination)
        .where(criteria)
    )

    examinations = db.scalars(
        select(Examination)
        .where(criteria)
        .order_by(
            Examination.examined_at.desc(),
            Examination.id.desc(),
        )
        .offset((page - 1) * 20)
        .limit(20)
    ).all()

    return ExaminationPage(
        items=[
            ExaminationOut.model_validate(item)
            for item in examinations
        ],
        total=total,
        page=page,
    )


def get_examination(
    db: Session,
    patient_id: int,
    examination_id: int,
) -> ExaminationOut:
    find_patient(db, patient_id)

    examination = db.scalar(
        select(Examination).where(
            Examination.id == examination_id,
            Examination.patient_id == patient_id,
        )
    )

    if examination is None:
        raise HTTPException(404, "Muayene kaydı bulunamadı.")

    return ExaminationOut.model_validate(examination)