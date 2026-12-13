from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_session
from app.models.clinical import Treatment
from app.services.symptoms import require_examination

router = APIRouter(
    prefix="/patients/{patient_id}/examinations/{examination_id}/treatments",
    tags=["Tedaviler"],
    dependencies=[Depends(current_session)],
)


class TreatmentInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    description: str = Field(min_length=1, max_length=10000)

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str) -> str:
        value = value.strip()
        if not value or "\x00" in value:
            raise ValueError("Geçerli bir tedavi açıklaması girin.")
        return value


class TreatmentUpdate(TreatmentInput):
    previous_description: str


class TreatmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    description: str


@router.get("", response_model=list[TreatmentOut])
def get_treatments(patient_id: int, examination_id: int, db: Session = Depends(get_db)):
    require_examination(db, patient_id, examination_id)
    return db.scalars(
        select(Treatment).where(Treatment.examination_id == examination_id).order_by(Treatment.id)
    ).all()


@router.post("", response_model=TreatmentOut, status_code=201)
def save_treatment(
    patient_id: int,
    examination_id: int,
    data: TreatmentInput,
    db: Session = Depends(get_db),
):
    require_examination(db, patient_id, examination_id, lock=True)
    treatment = Treatment(examination_id=examination_id, description=data.description)
    db.add(treatment)
    db.flush()
    result = TreatmentOut.model_validate(treatment)
    db.commit()
    return result


@router.put("/{treatment_id}", response_model=TreatmentOut)
def update_treatment(
    patient_id: int,
    examination_id: int,
    treatment_id: int,
    data: TreatmentUpdate,
    db: Session = Depends(get_db),
):
    require_examination(db, patient_id, examination_id, lock=True)
    treatment = db.scalar(
        select(Treatment).where(
            Treatment.id == treatment_id,
            Treatment.examination_id == examination_id,
        )
    )
    if treatment is None:
        raise HTTPException(404, "Tedavi kaydı bulunamadı.")
    if treatment.description == data.description:
        return TreatmentOut.model_validate(treatment)
    if treatment.description != data.previous_description:
        raise HTTPException(409, "Tedavi başka bir oturumda değişti. Sayfayı yenileyin.")

    treatment.description = data.description
    result = TreatmentOut.model_validate(treatment)
    db.commit()
    return result