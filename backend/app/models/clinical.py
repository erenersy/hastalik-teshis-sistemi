from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Identity,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Symptom(Base):
    __tablename__ = "symptoms"

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    code: Mapped[str] = mapped_column(String(80), unique=True)
    name: Mapped[str] = mapped_column(String(220))
    category: Mapped[str] = mapped_column(String(80))
    numeric_max: Mapped[int | None] = mapped_column(Integer)


class ExaminationSymptom(Base):
    __tablename__ = "examination_symptoms"
    __table_args__ = (
        CheckConstraint(
            "(status IS NOT NULL AND status IN ('mevcut', 'yok', 'bilinmiyor') "
            "AND numeric_value IS NULL) OR "
            "(status IS NULL AND numeric_value IS NOT NULL AND numeric_value >= 0)",
            name="ck_examination_symptoms_value",
        ),
    )

    examination_id: Mapped[int] = mapped_column(
        ForeignKey("examinations.id", ondelete="CASCADE"),
        primary_key=True,
    )
    symptom_id: Mapped[int] = mapped_column(
        ForeignKey("symptoms.id", ondelete="RESTRICT"),
        primary_key=True,
    )
    status: Mapped[str | None] = mapped_column(String(12))
    numeric_value: Mapped[int | None] = mapped_column(Integer)


class Evaluation(Base):
    __tablename__ = "evaluations"

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    examination_id: Mapped[int] = mapped_column(
        ForeignKey("examinations.id", ondelete="CASCADE"),
        index=True,
    )
    rule_version: Mapped[str] = mapped_column(String(32))
    findings: Mapped[dict] = mapped_column(JSONB)
    result: Mapped[dict] = mapped_column(JSONB)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )


class Diagnosis(Base):
    __tablename__ = "diagnoses"

    examination_id: Mapped[int] = mapped_column(
        ForeignKey("examinations.id", ondelete="CASCADE"),
        primary_key=True,
    )
    description: Mapped[str] = mapped_column(Text)


class Treatment(Base):
    __tablename__ = "treatments"

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    examination_id: Mapped[int] = mapped_column(
        ForeignKey("examinations.id", ondelete="CASCADE"),
        index=True,
    )
    description: Mapped[str] = mapped_column(Text)


class TreatmentMedication(Base):
    __tablename__ = "treatment_medications"

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    treatment_id: Mapped[int] = mapped_column(
        ForeignKey("treatments.id", ondelete="CASCADE"),
        index=True,
    )
    name: Mapped[str] = mapped_column(String(120))
    dose: Mapped[str] = mapped_column(String(120))
    frequency: Mapped[str] = mapped_column(String(120))
    duration: Mapped[str] = mapped_column(String(120))