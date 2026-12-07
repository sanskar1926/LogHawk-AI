import pytest
from unittest.mock import MagicMock
from app.notifications.dispatcher import NotificationDispatcher
from app.incidents.models import Incident
from datetime import datetime

@pytest.fixture
def dummy_incident_high():
    return Incident(
        timestamp=datetime.now(), source_ip="127.0.0.1", attack_type="SQLi", severity="HIGH",
        confidence=90, reason="test", matched_pattern="test", raw_log="test"
    )

@pytest.fixture
def dummy_incident_low():
    return Incident(
        timestamp=datetime.now(), source_ip="127.0.0.1", attack_type="SQLi", severity="LOW",
        confidence=90, reason="test", matched_pattern="test", raw_log="test"
    )

@pytest.fixture
def dummy_repo():
    repo = MagicMock()
    return repo

def test_dispatcher_severity_filtering(dummy_repo, dummy_incident_low, dummy_incident_high):
    provider = MagicMock()
    provider.name = "MockProvider"
    provider.is_enabled.return_value = True
    provider.send.return_value = None
    
    dispatcher = NotificationDispatcher(providers=[provider], history_repo=dummy_repo)
    
    # Low severity should not be dispatched
    dispatcher.notify(dummy_incident_low, incident_id=2)
    provider.send.assert_not_called()
    dummy_repo.record_notification.assert_not_called()
    
    # High severity should be dispatched
    dispatcher.notify(dummy_incident_high, incident_id=1)
    provider.send.assert_called_once_with(dummy_incident_high)
    dummy_repo.record_notification.assert_called_once_with(incident_id=1, method="MockProvider", status="SUCCESS")

def test_dispatcher_exception_swallowing(dummy_repo, dummy_incident_high):
    provider = MagicMock()
    provider.name = "MockProvider"
    provider.is_enabled.return_value = True
    provider.send.side_effect = Exception("Random Error")
    
    dispatcher = NotificationDispatcher(providers=[provider], history_repo=dummy_repo)
    
    # Should not raise exception
    dispatcher.notify(dummy_incident_high, incident_id=1)
    
    dummy_repo.record_notification.assert_called_once_with(incident_id=1, method="MockProvider", status="FAILED")

def test_dispatcher_provider_throws_raw_exception(dummy_repo, dummy_incident_high):
    provider = MagicMock()
    provider.name = "MockProvider"
    provider.is_enabled.return_value = True
    provider.send.side_effect = Exception("Catastrophic Failure")
    
    dispatcher = NotificationDispatcher(providers=[provider], history_repo=dummy_repo)
    
    # The dispatcher swallows BLE001 exceptions
    dispatcher.notify(dummy_incident_high, incident_id=1)
    
    dummy_repo.record_notification.assert_called_once_with(incident_id=1, method="MockProvider", status="FAILED")
