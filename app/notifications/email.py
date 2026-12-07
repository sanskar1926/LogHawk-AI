"""Email notification provider."""

import smtplib
from email.message import EmailMessage

from app.config.settings import settings
from app.incidents.models import Incident
from app.utils.logger import get_logger

logger = get_logger(__name__)


class EmailNotificationProvider:
    """Delivers alerts via SMTP email."""

    @property
    def name(self) -> str:
        return "EMAIL"

    def is_enabled(self) -> bool:
        return settings.EMAIL_ENABLED and bool(
            settings.SMTP_HOST and settings.SMTP_PORT
        )

    def send(self, incident: Incident) -> None:
        """Send an email to the configured recipients."""
        host = settings.SMTP_HOST
        port = settings.SMTP_PORT
        user = settings.SMTP_USER
        password = settings.SMTP_PASSWORD

        if not host or not port:
            raise ValueError("SMTP host or port not configured.")

        msg = EmailMessage()
        msg.set_content(
            f"LogHawk AI detected a {incident.severity} incident.\n\n"
            f"Source IP: {incident.source_ip}\n"
            f"Attack Type: {incident.attack_type}\n"
            f"Confidence: {incident.confidence}%\n\n"
            f"Reasoning:\n{incident.reason}\n\n"
            f"Recommendation:\n{incident.mitre_reference_url or 'Investigate immediately.'}"
        )
        msg["Subject"] = f"LogHawk Alert: {incident.severity} - {incident.attack_type}"
        msg["From"] = user or "loghawk@localhost"
        msg["To"] = user or "admin@localhost"

        try:
            with smtplib.SMTP(host, port, timeout=5) as server:
                if user and password:
                    server.starttls()
                    server.login(user, password)
                server.send_message(msg)
        except Exception as e:
            raise RuntimeError(f"Failed to send email notification: {e}") from e
