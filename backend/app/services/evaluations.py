import json
from pathlib import Path
from zoneinfo import ZoneInfo

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.expert_system.engine import evaluate_rules
from app.models import Examination, Patient
from app.models.clinical import Evaluation
from app.services.symptoms import (
    CATALOG,
    SymptomValue,
    read_selections,
    require_examination,
)

RULES_PATH = Path(__file__).resolve().parents[1] / "expert_system" / "rules.json"
RULESET = json.loads(RULES_PATH.read_text(encoding="utf-8"))
ISTANBUL = ZoneInfo("Europe/Istanbul")


def examination_age(db: Session, patient_id: int, examination_id: int) -> int:
    examined_at, birth_date = db.execute(
        select(Examination.examined_at, Patient.birth_date)
        .join(Patient, Patient.id == Examination.patient_id)
        .where(
            Examination.id == examination_id,
            Examination.patient_id == patient_id,
        )
    ).one()
    exam_date = examined_at.astimezone(ISTANBUL).date()
    birthday_passed = (exam_date.month, exam_date.day) >= (
        birth_date.month,
        birth_date.day,
    )
    return exam_date.year - birth_date.year - int(not birthday_passed)


def latest_evaluation(db: Session, examination_id: int) -> Evaluation | None:
    return db.scalar(
        select(Evaluation)
        .where(Evaluation.examination_id == examination_id)
        .order_by(Evaluation.id.desc())
        .limit(1)
    )


def evaluation_output(evaluation: Evaluation, current_findings, age: int):
    return {
        "id": evaluation.id,
        "created_at": evaluation.created_at,
        "rule_version": evaluation.rule_version,
        "findings": evaluation.findings,
        "result": evaluation.result,
        "current": (
            evaluation.findings == current_findings
            and evaluation.rule_version == RULESET["version"]
            and evaluation.result.get("age_at_evaluation") == age
        ),
    }


def get_evaluation(db: Session, patient_id: int, examination_id: int):
    require_examination(db, patient_id, examination_id)
    evaluation = latest_evaluation(db, examination_id)
    if evaluation is None:
        return None

    age = examination_age(db, patient_id, examination_id)
    return evaluation_output(
        evaluation,
        read_selections(db, examination_id),
        age,
    )


def evaluate_symptoms(
    db: Session,
    patient_id: int,
    examination_id: int,
    expected_selections: dict[str, SymptomValue],
):
    require_examination(db, patient_id, examination_id, lock=True)
    findings = read_selections(db, examination_id)

    if findings != expected_selections:
        raise HTTPException(
            409, "Belirti kaydı değişti. Sayfayı yenileyip tekrar deneyin."
        )
    if not any(value in ("mevcut", "yok") for value in findings.values()):
        raise HTTPException(
            422, "Değerlendirme için bir belirtiyi Mevcut veya Yok seçin."
        )

    age = examination_age(db, patient_id, examination_id)
    result = evaluate_rules(RULESET["rules"], findings, CATALOG, age)
    evaluation = Evaluation(
        examination_id=examination_id,
        rule_version=RULESET["version"],
        findings=findings,
        result={**result, "age_at_evaluation": age},
    )
    db.add(evaluation)
    db.flush()
    response = evaluation_output(evaluation, findings, age)
    db.commit()
    return response