import json
from pathlib import Path
from typing import Literal

from fastapi import HTTPException
from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.models import Examination
from app.models.clinical import ExaminationSymptom, Symptom

SymptomStatus = Literal["mevcut", "yok", "bilinmiyor"]
SymptomValue = SymptomStatus | int

CATALOG_PATH = Path(__file__).resolve().parents[1] / "data" / "symptoms.json"


def load_catalog():
    groups = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    catalog = {}
    for category, fields in groups.items():
        for code, spec in fields.items():
            details = {"name": spec, "numeric_max": None} if isinstance(spec, str) else spec
            catalog[code] = {"code": code, "category": category, **details}
    return catalog


CATALOG = load_catalog()


def require_examination(db: Session, patient_id: int, examination_id: int, *, lock=False):
    query = select(Examination.id).where(
        Examination.id == examination_id,
        Examination.patient_id == patient_id,
    )
    if lock:
        query = query.with_for_update()
    if db.scalar(query) is None:
        raise HTTPException(404, "Muayene kaydı bulunamadı.")


def read_selections(db: Session, examination_id: int) -> dict[str, SymptomValue]:
    rows = db.execute(
        select(Symptom.code, ExaminationSymptom.status, ExaminationSymptom.numeric_value)
        .join(ExaminationSymptom, ExaminationSymptom.symptom_id == Symptom.id)
        .where(ExaminationSymptom.examination_id == examination_id)
    )
    return {
        code: status if status is not None else number
        for code, status, number in rows
        if code in CATALOG
    }


def get_symptoms(db: Session, patient_id: int, examination_id: int):
    require_examination(db, patient_id, examination_id)
    return {
        "catalog": list(CATALOG.values()),
        "selections": read_selections(db, examination_id),
    }


def validate_selections(selections: dict[str, SymptomValue]):
    for code, value in selections.items():
        field = CATALOG.get(code)
        if field is None:
            raise HTTPException(422, "Listede bulunmayan bir belirti gönderildi.")
        maximum = field["numeric_max"]
        if maximum is None:
            valid = value in ("mevcut", "yok", "bilinmiyor")
        else:
            valid = type(value) is int and 0 <= value <= maximum
        if not valid:
            raise HTTPException(422, f'{field["name"]} için geçerli bir değer girin.')


def save_symptoms(
    db: Session,
    patient_id: int,
    examination_id: int,
    selections: dict[str, SymptomValue],
    previous_selections: dict[str, SymptomValue],
):
    validate_selections(selections)
    require_examination(db, patient_id, examination_id, lock=True)
    current = read_selections(db, examination_id)

    if current == selections:
        return {"selections": current}
    if current != previous_selections:
        raise HTTPException(409, "Belirti kaydı değişti. Sayfayı yenileyip tekrar deneyin.")

    db.execute(
        insert(Symptom)
        .values(list(CATALOG.values()))
        .on_conflict_do_nothing(index_elements=[Symptom.code])
    )
    catalog_ids = dict(db.execute(select(Symptom.code, Symptom.id)).all())

    db.execute(
        delete(ExaminationSymptom).where(
            ExaminationSymptom.examination_id == examination_id,
            ExaminationSymptom.symptom_id.in_([catalog_ids[code] for code in CATALOG]),
        )
    )
    db.add_all(
        ExaminationSymptom(
            examination_id=examination_id,
            symptom_id=catalog_ids[code],
            status=value if isinstance(value, str) else None,
            numeric_value=value if isinstance(value, int) else None,
        )
        for code, value in selections.items()
    )
    db.commit()
    return {"selections": selections}