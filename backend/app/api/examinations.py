from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_session
from app.schemas.examinations import (
    ExaminationInput,
    ExaminationOut,
    ExaminationPage,
)
from app.services import examinations

router = APIRouter(
    prefix="/patients/{patient_id}/examinations",
    tags=["Muayeneler"],
    dependencies=[Depends(current_session)],
)


@router.post("", status_code=201, response_model=ExaminationOut)
def create_examination(
    patient_id: int,
    data: ExaminationInput,
    db: Session = Depends(get_db),
):
    return examinations.create_examination(db, patient_id, data)


@router.get("", response_model=ExaminationPage)
def get_patient_history(
    patient_id: int,
    page: int = Query(default=1, ge=1),
    db: Session = Depends(get_db),
):
    return examinations.get_patient_history(db, patient_id, page)


@router.get("/{examination_id}", response_model=ExaminationOut)
def get_examination(
    patient_id: int,
    examination_id: int,
    db: Session = Depends(get_db),
):
    return examinations.get_examination(
        db,
        patient_id,
        examination_id,
    )