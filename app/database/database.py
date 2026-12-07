"""Database engine, session lifecycle, and schema creation utilities."""

from collections.abc import Generator
from pathlib import Path

from sqlalchemy import Inspector, create_engine, inspect, text
from sqlalchemy.orm import Session, sessionmaker

from app.config.settings import settings
from app.database.base import Base

database_path = Path(settings.DATABASE_PATH)
database_path.parent.mkdir(parents=True, exist_ok=True)

engine = create_engine(f"sqlite:///{database_path.as_posix()}")
SessionLocal: sessionmaker[Session] = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


def _migrate_database() -> None:
    """Add new columns to existing tables without dropping data.

    Each ALTER TABLE statement is only executed when the target column is
    absent, making this function safe to call repeatedly on any database
    version.
    """
    inspector: Inspector = inspect(engine)
    existing_columns = {
        col["name"] for col in inspector.get_columns("incidents")
    }

    migrations: list[str] = []
    if "mitre_technique_id" not in existing_columns:
        migrations.append(
            "ALTER TABLE incidents ADD COLUMN mitre_technique_id VARCHAR(50)"
        )
    if "mitre_technique_name" not in existing_columns:
        migrations.append(
            "ALTER TABLE incidents ADD COLUMN mitre_technique_name VARCHAR(255)"
        )
    if "mitre_tactic" not in existing_columns:
        migrations.append(
            "ALTER TABLE incidents ADD COLUMN mitre_tactic VARCHAR(255)"
        )
    if "raw_log" not in existing_columns:
        migrations.append(
            "ALTER TABLE incidents ADD COLUMN raw_log TEXT"
        )
    if "mitre_reference_url" not in existing_columns:
        migrations.append(
            "ALTER TABLE incidents ADD COLUMN mitre_reference_url TEXT"
        )

    if migrations:
        with engine.begin() as connection:
            for statement in migrations:
                connection.execute(text(statement))


def create_database() -> None:
    """Create all tables declared in the ORM metadata and apply migrations."""
    Base.metadata.create_all(bind=engine)
    _migrate_database()


def get_session() -> Generator[Session, None, None]:
    """Yield a database session and close it after the caller finishes."""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
