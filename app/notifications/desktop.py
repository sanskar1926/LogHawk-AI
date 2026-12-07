"""Desktop notification provider."""

from app.config.settings import settings
from app.incidents.models import Incident
from app.utils.logger import get_logger

logger = get_logger(__name__)


class DesktopNotificationProvider:
    """Delivers alerts to the local desktop environment."""

    @property
    def name(self) -> str:
        return "DESKTOP"

    def is_enabled(self) -> bool:
        return settings.DESKTOP_NOTIFICATIONS

    def send(self, incident: Incident) -> None:
        """Simulate a desktop notification via application logs."""
        logger.info(
            f"DESKTOP ALERT: {incident.severity} incident from {incident.source_ip} "
            f"({incident.attack_type})"
        )
