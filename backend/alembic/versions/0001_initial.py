"""Doktor, oturum, hasta ve temel muayene tabloları."""

import sqlalchemy as sa

from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "users",
        sa.Column("id", sa.Integer, sa.Identity(), primary_key=True),
        sa.Column("username", sa.String(80), nullable=False, unique=True),
        sa.Column("display_name", sa.String(120), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
    )
    op.create_table(
        "sessions",
        sa.Column("id", sa.Integer, sa.Identity(), primary_key=True),
        sa.Column(
            "user_id", sa.Integer, sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False
        ),
        sa.Column("token_hash", sa.String(64), nullable=False, unique=True),
        sa.Column("csrf_token", sa.String(64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_sessions_expires_at", "sessions", ["expires_at"])
    op.create_table(
        "patients",
        sa.Column("id", sa.Integer, sa.Identity(), primary_key=True),
        sa.Column("first_name", sa.String(80), nullable=False),
        sa.Column("last_name", sa.String(80), nullable=False),
        sa.Column("birth_date", sa.Date, nullable=False),
        sa.Column("national_id", sa.String(11), unique=True),
        sa.Column("contact", sa.String(200)),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.CheckConstraint(
            "national_id IS NULL OR national_id ~ '^[0-9]{11}$'", name="ck_patient_tc"
        ),
    )
    op.create_table(
        "examinations",
        sa.Column("id", sa.Integer, sa.Identity(), primary_key=True),
        sa.Column(
            "patient_id",
            sa.Integer,
            sa.ForeignKey("patients.id", ondelete="RESTRICT"),
            nullable=False,
        ),
        sa.Column("examined_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("complaint", sa.Text),
    )
    op.create_index("ix_examinations_patient_id", "examinations", ["patient_id"])


def downgrade():
    op.drop_table("examinations")
    op.drop_table("patients")
    op.drop_table("sessions")
    op.drop_table("users")
