from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_session
from app.models.clinical import Diagnosis
from app.services.symptoms import require_examination

router = APIRouter(
    prefix="/patients/{patient_id}/examinations/{examination_id}/diagnosis",
    tags=["Doktor Teşhisi"],
    dependencies=[Depends(current_session)],
)


class DiagnosisUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    description: str = Field(min_length=1, max_length=10000)
    previous_description: str | None

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str) -> str:
        value = value.strip()
        if not value or "\x00" in value:
            raise ValueError("Geçerli bir teşhis metni girin.")
        return value


class DiagnosisOut(BaseModel):
    description: str | None


@router.get("", response_model=DiagnosisOut)
def get_diagnosis(patient_id: int, examination_id: int, db: Session = Depends(get_db)):
    require_examination(db, patient_id, examination_id)
    diagnosis = db.get(Diagnosis, examination_id)
    return DiagnosisOut(description=diagnosis.description if diagnosis is not None else None)


@router.put("", response_model=DiagnosisOut)
def save_diagnosis(
    patient_id: int,
    examination_id: int,
    data: DiagnosisUpdate,
    db: Session = Depends(get_db),
):
    require_examination(db, patient_id, examination_id, lock=True)
    diagnosis = db.get(Diagnosis, examination_id)
    current = diagnosis.description if diagnosis is not None else None

    if current == data.description:
        return DiagnosisOut(description=data.description)
    if current != data.previous_description:
        raise HTTPException(409, "Teşhis başka bir oturumda değişti. Sayfayı yenileyin.")

    if diagnosis is None:
        db.add(Diagnosis(examination_id=examination_id, description=data.description))
    else:
        diagnosis.description = data.description

    db.commit()
    return DiagnosisOut(description=data.description)