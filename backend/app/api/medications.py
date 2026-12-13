from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.clinical import Treatment, TreatmentMedication
from app.services.symptoms import require_examination

router = APIRouter(prefix="/{treatment_id}/medications")


class MedicationValues(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str
    dose: str
    frequency: str
    duration: str


class MedicationInput(MedicationValues):
    @field_validator("name", "dose", "frequency", "duration")
    @classmethod
    def validate_text(cls, value: str) -> str:
        value = value.strip()
        if not value or len(value) > 120 or "\x00" in value:
            raise ValueError("Bu alan 1–120 karakter olmalıdır.")
        return value


class MedicationOut(MedicationValues):
    model_config = ConfigDict(from_attributes=True, extra="forbid")

    id: int


class MedicationUpdate(MedicationInput):
    previous: MedicationOut


def require_treatment(
    db: Session, patient_id: int, examination_id: int, treatment_id: int, *, lock=False
):
    require_examination(db, patient_id, examination_id, lock=lock)
    found = db.scalar(
        select(Treatment.id).where(
            Treatment.id == treatment_id,
            Treatment.examination_id == examination_id,
        )
    )
    if found is None:
        raise HTTPException(404, "Tedavi kaydı bulunamadı.")


def get_medication(db: Session, treatment_id: int, medication_id: int) -> TreatmentMedication:
    row = db.scalar(
        select(TreatmentMedication).where(
            TreatmentMedication.id == medication_id,
            TreatmentMedication.treatment_id == treatment_id,
        )
    )
    if row is None:
        raise HTTPException(404, "İlaç kaydı bulunamadı.")
    return row


def check_previous(current: MedicationOut, previous: MedicationOut):
    if current != previous:
        raise HTTPException(409, "İlaç kaydı başka bir oturumda değişti. Sayfayı yenileyin.")


@router.get("", response_model=list[MedicationOut])
def get_treatment_medications(
    patient_id: int,
    examination_id: int,
    treatment_id: int,
    db: Session = Depends(get_db),
):
    require_treatment(db, patient_id, examination_id, treatment_id)
    return db.scalars(
        select(TreatmentMedication)
        .where(TreatmentMedication.treatment_id == treatment_id)
        .order_by(TreatmentMedication.id)
    ).all()


@router.post("", response_model=MedicationOut, status_code=201)
def save_treatment_medication(
    patient_id: int,
    examination_id: int,
    treatment_id: int,
    data: MedicationInput,
    db: Session = Depends(get_db),
):
    require_treatment(db, patient_id, examination_id, treatment_id, lock=True)
    row = TreatmentMedication(treatment_id=treatment_id, **data.model_dump())
    db.add(row)
    db.flush()
    result = MedicationOut.model_validate(row)
    db.commit()
    return result


@router.put("/{medication_id}", response_model=MedicationOut)
def update_treatment_medication(
    patient_id: int,
    examination_id: int,
    treatment_id: int,
    medication_id: int,
    data: MedicationUpdate,
    db: Session = Depends(get_db),
):
    require_treatment(db, patient_id, examination_id, treatment_id, lock=True)
    row = get_medication(db, treatment_id, medication_id)
    values = data.model_dump(exclude={"previous"})
    current = MedicationOut.model_validate(row)

    if current.model_dump(exclude={"id"}) == values:
        return current

    check_previous(current, data.previous)
    for field, value in values.items():
        setattr(row, field, value)

    result = MedicationOut.model_validate(row)
    db.commit()
    return result


@router.delete("/{medication_id}", status_code=204)
def delete_treatment_medication(
    patient_id: int,
    examination_id: int,
    treatment_id: int,
    medication_id: int,
    previous: MedicationOut,
    db: Session = Depends(get_db),
):
    require_treatment(db, patient_id, examination_id, treatment_id, lock=True)
    row = get_medication(db, treatment_id, medication_id)
    check_previous(MedicationOut.model_validate(row), previous)
    db.delete(row)
    db.commit()
    return Response(status_code=204)