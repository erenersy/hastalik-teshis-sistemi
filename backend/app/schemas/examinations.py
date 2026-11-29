from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class ExaminationInput(BaseModel):
    examined_at: AwareDatetime
    complaint: str | None = Field(default=None, max_length=5000)
    notes: str | None = Field(default=None, max_length=10000)

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
    )

    @field_validator("complaint", "notes")
    @classmethod
    def empty_text_to_none(cls, value):
        return value or None


class ExaminationOut(ExaminationInput):
    id: int
    patient_id: int

    model_config = ConfigDict(
        from_attributes=True,
        str_strip_whitespace=True,
        extra="forbid",
    )


class ExaminationPage(BaseModel):
    items: list[ExaminationOut]
    total: int
    page: int
    page_size: int = 20