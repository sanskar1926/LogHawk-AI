import pytest
from app.database.repository import NotificationHistoryRepository
from app.database.models import NotificationHistory

@pytest.fixture
def repo(db_session):
    return NotificationHistoryRepository(db_session)

def test_save_notification(repo):
    history = repo.record_notification(
        incident_id=1,
        method="Telegram",
        status="Success"
    )
    assert history.id is not None
    assert history.incident_id == 1
    assert history.method == "Telegram"
    assert history.status == "Success"

def test_save_notification_failure(repo):
    history = repo.record_notification(
        incident_id=2,
        method="Email",
        status="Failed"
    )
    assert history.id is not None
    assert history.status == "Failed"
