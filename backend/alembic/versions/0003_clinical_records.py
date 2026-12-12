"""Muayeneye bağlı klinik kayıt tablolarını ekler."""

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "symptoms",
        sa.Column("id", sa.Integer(), sa.Identity(), primary_key=True),
        sa.Column("code", sa.String(80), nullable=False, unique=True),
        sa.Column("name", sa.String(220), nullable=False),
        sa.Column("category", sa.String(80), nullable=False),
        sa.Column("numeric_max", sa.Integer(), nullable=True),
    )

    op.create_table(
        "examination_symptoms",
        sa.Column(
            "examination_id",
            sa.Integer(),
            sa.ForeignKey("examinations.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "symptom_id",
            sa.Integer(),
            sa.ForeignKey("symptoms.id", ondelete="RESTRICT"),
            primary_key=True,
        ),
        sa.Column("status", sa.String(12), nullable=True),
        sa.Column("numeric_value", sa.Integer(), nullable=True),
        sa.CheckConstraint(
            "(status IS NOT NULL AND status IN ('mevcut', 'yok', 'bilinmiyor') "
            "AND numeric_value IS NULL) OR "
            "(status IS NULL AND numeric_value IS NOT NULL AND numeric_value >= 0)",
            name="ck_examination_symptoms_value",
        ),
    )

    op.create_table(
        "evaluations",
        sa.Column("id", sa.Integer(), sa.Identity(), primary_key=True),
        sa.Column(
            "examination_id",
            sa.Integer(),
            sa.ForeignKey("examinations.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("rule_version", sa.String(32), nullable=False),
        sa.Column("findings", JSONB(), nullable=False),
        sa.Column("result", JSONB(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("ix_evaluations_examination_id", "evaluations", ["examination_id"])

    op.create_table(
        "diagnoses",
        sa.Column(
            "examination_id",
            sa.Integer(),
            sa.ForeignKey("examinations.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("description", sa.Text(), nullable=False),
    )

    op.create_table(
        "treatments",
        sa.Column("id", sa.Integer(), sa.Identity(), primary_key=True),
        sa.Column(
            "examination_id",
            sa.Integer(),
            sa.ForeignKey("examinations.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("description", sa.Text(), nullable=False),
    )
    op.create_index("ix_treatments_examination_id", "treatments", ["examination_id"])

    op.create_table(
        "treatment_medications",
        sa.Column("id", sa.Integer(), sa.Identity(), primary_key=True),
        sa.Column(
            "treatment_id",
            sa.Integer(),
            sa.ForeignKey("treatments.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("dose", sa.String(120), nullable=False),
        sa.Column("frequency", sa.String(120), nullable=False),
        sa.Column("duration", sa.String(120), nullable=False),
    )
    op.create_index(
        "ix_treatment_medications_treatment_id",
        "treatment_medications",
        ["treatment_id"],
    )


def downgrade():
    op.drop_table("treatment_medications")
    op.drop_table("treatments")
    op.drop_table("diagnoses")
    op.drop_table("evaluations")
    op.drop_table("examination_symptoms")
    op.drop_table("symptoms")