import re
from datetime import date, datetime
from zoneinfo import ZoneInfo

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PatientInput(BaseModel):
    first_name: str = Field(min_length=1, max_length=80)
    last_name: str = Field(min_length=1, max_length=80)
    birth_date: date
    national_id: str | None = None
    contact: str | None = Field(default=None, max_length=200)
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    @field_validator("birth_date")
    @classmethod
    def past_birth_date(cls, value):
        if value > datetime.now(ZoneInfo("Europe/Istanbul")).date():
            raise ValueError("Doğum tarihi gelecekte olamaz.")
        return value

    @field_validator("national_id")
    @classmethod
    def valid_national_id(cls, value):
        if not value:
            return None
        if not re.fullmatch(r"[0-9]{11}", value):
            raise ValueError("T.C. kimlik numarası 11 rakam olmalıdır.")
        return value

    @field_validator("contact")
    @classmethod
    def empty_contact(cls, value):
        return value or None


class PatientOut(PatientInput):
    id: int
    patient_number: str
    created_at: datetime
    examination_count: int = 0
    model_config = ConfigDict(from_attributes=True)


class PatientSearch(BaseModel):
    query: str = Field(default="", max_length=200)
    page: int = Field(default=1, ge=1)
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")


class PatientPage(BaseModel):
    items: list[PatientOut]
    total: int
    page: int
    page_size: int = 20


class DeleteConfirmation(BaseModel):
    confirmed: bool
    model_config = ConfigDict(extra="forbid")
