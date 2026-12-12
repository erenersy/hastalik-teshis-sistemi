from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field, StrictInt
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_session
from app.services import evaluations
from app.services.symptoms import SymptomStatus

router = APIRouter(
    prefix="/patients/{patient_id}/examinations/{examination_id}/evaluation",
    tags=["Uzman Sistem"],
    dependencies=[Depends(current_session)],
)


class EvaluationInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    selections: dict[str, SymptomStatus | StrictInt] = Field(max_length=100)


@router.get("")
def get_evaluation(
    patient_id: int,
    examination_id: int,
    db: Session = Depends(get_db),
):
    return evaluations.get_evaluation(db, patient_id, examination_id)


@router.post("", status_code=201)
def evaluate_symptoms(
    patient_id: int,
    examination_id: int,
    data: EvaluationInput,
    db: Session = Depends(get_db),
):
    return evaluations.evaluate_symptoms(
        db,
        patient_id,
        examination_id,
        data.selections,
    )