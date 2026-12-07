import pytest
from unittest.mock import patch, MagicMock
from app.notifications.desktop import DesktopNotificationProvider
from app.notifications.telegram import TelegramNotificationProvider
from app.notifications.email import EmailNotificationProvider
from app.incidents.models import Incident
from datetime import datetime

@pytest.fixture
def dummy_incident():
    incident = Incident(
        timestamp=datetime.now(),
        source_ip="127.0.0.1",
        attack_type="SQLi",
        severity="HIGH",
        confidence=90,
        reason="Test",
        matched_pattern="test",
        raw_log="test"
    )
    return incident

def test_desktop_provider(dummy_incident, caplog):
    provider = DesktopNotificationProvider()
    assert provider.name == "DESKTOP"
    provider.send(dummy_incident)
    assert "DESKTOP ALERT: HIGH incident from 127.0.0.1 (SQLi)" in caplog.text

@patch("urllib.request.urlopen")
def test_telegram_provider_success(mock_urlopen, dummy_incident):
    provider = TelegramNotificationProvider()
    mock_response = MagicMock()
    mock_response.status = 200
    mock_urlopen.return_value.__enter__.return_value = mock_response
    
    with patch("app.config.settings.settings.TELEGRAM_BOT_TOKEN", "fake"), \
         patch("app.config.settings.settings.TELEGRAM_CHAT_ID", "123"):
        provider.send(dummy_incident)
        
    mock_urlopen.assert_called_once()

@patch("urllib.request.urlopen")
def test_telegram_provider_failure(mock_urlopen, dummy_incident):
    provider = TelegramNotificationProvider()
    mock_urlopen.side_effect = Exception("Network Error")
    
    with patch("app.config.settings.settings.TELEGRAM_BOT_TOKEN", "fake"), \
         patch("app.config.settings.settings.TELEGRAM_CHAT_ID", "123"):
        with pytest.raises(Exception, match="Network Error"):
            provider.send(dummy_incident)

@patch("smtplib.SMTP")
def test_email_provider_success(mock_smtp, dummy_incident):
    provider = EmailNotificationProvider()
    
    with patch("app.config.settings.settings.SMTP_HOST", "localhost"), \
         patch("app.config.settings.settings.SMTP_PORT", 587), \
         patch("app.config.settings.settings.SMTP_USER", "user"), \
         patch("app.config.settings.settings.SMTP_PASSWORD", "pass"):
        provider.send(dummy_incident)
        
    mock_smtp.assert_called_once()
    mock_smtp.return_value.__enter__.return_value.send_message.assert_called_once()

@patch("smtplib.SMTP")
def test_email_provider_failure(mock_smtp, dummy_incident):
    provider = EmailNotificationProvider()
    mock_smtp.side_effect = Exception("SMTP Error")
    
    with patch("app.config.settings.settings.SMTP_HOST", "localhost"), \
         patch("app.config.settings.settings.SMTP_PORT", 587):
        with pytest.raises(RuntimeError, match="Failed to send email notification: SMTP Error"):
            provider.send(dummy_incident)
