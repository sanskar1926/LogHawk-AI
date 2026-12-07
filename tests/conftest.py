import pytest
from datetime import datetime, timezone
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database.base import Base
from app.parser.models import LogEntry

# A reusable memory-based engine and session factory for tests
@pytest.fixture(scope="session")
def engine():
    return create_engine("sqlite:///:memory:")

@pytest.fixture(scope="session")
def tables(engine):
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def db_session(engine, tables):
    """Returns a fresh database session for a test."""
    connection = engine.connect()
    transaction = connection.begin()
    SessionLocal = sessionmaker(bind=connection)
    session = SessionLocal()

    yield session

    session.close()
    transaction.rollback()
    connection.close()

@pytest.fixture
def sample_log_entry():
    """A standard LogEntry for testing downstream processing."""
    return LogEntry(
        timestamp=datetime.now(timezone.utc),
        ip_address="192.168.1.100",
        method="GET",
        path="/vulnerable/path?q=union+select",
        protocol="HTTP/1.1",
        status_code=200,
        response_size=1024,
        raw_line="192.168.1.100 - - [10/Oct/2026:13:55:36 +0000] \"GET /vulnerable/path?q=union+select HTTP/1.1\" 200 1024",
        user_agent="Mozilla/5.0",
        referer="http://example.com"
    )
