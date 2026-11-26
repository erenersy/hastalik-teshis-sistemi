from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_session
from app.schemas.patients import (
    DeleteConfirmation,
    PatientInput,
    PatientOut,
    PatientPage,
    PatientSearch,
)
from app.services import patients

router = APIRouter(prefix="/patients", tags=["Hastalar"], dependencies=[Depends(current_session)])


@router.post("/search", response_model=PatientPage)
def list_patients(data: PatientSearch, db: Session = Depends(get_db)):
    return patients.list_patients(db, data)


@router.post("", status_code=201, response_model=PatientOut)
def create_patient(data: PatientInput, db: Session = Depends(get_db)):
    return patients.create_patient(db, data)


@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    return patients.patient_output(db, patients.find_patient(db, patient_id))


@router.put("/{patient_id}", response_model=PatientOut)
def update_patient(patient_id: int, data: PatientInput, db: Session = Depends(get_db)):
    return patients.update_patient(db, patient_id, data)


@router.delete("/{patient_id}", status_code=204)
def delete_patient(patient_id: int, data: DeleteConfirmation, db: Session = Depends(get_db)):
    patients.delete_patient(db, patient_id, data.confirmed)
    return Response(status_code=204)
