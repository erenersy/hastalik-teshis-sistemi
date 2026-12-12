from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field, StrictInt
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_session
from app.services import symptoms
from app.services.symptoms import SymptomStatus

router = APIRouter(
    prefix="/patients/{patient_id}/examinations/{examination_id}/symptoms",
    tags=["Belirtiler"],
    dependencies=[Depends(current_session)],
)


class SymptomUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    selections: dict[str, SymptomStatus | StrictInt] = Field(max_length=100)
    previous_selections: dict[str, SymptomStatus | StrictInt] = Field(max_length=100)


@router.get("")
def get_symptoms(patient_id: int, examination_id: int, db: Session = Depends(get_db)):
    return symptoms.get_symptoms(db, patient_id, examination_id)


@router.put("")
def save_symptoms(
    patient_id: int,
    examination_id: int,
    data: SymptomUpdate,
    db: Session = Depends(get_db),
):
    return symptoms.save_symptoms(
        db,
        patient_id,
        examination_id,
        data.selections,
        data.previous_selections,
    )