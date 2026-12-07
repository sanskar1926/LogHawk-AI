"""Notification dispatcher and coordinator."""

from typing import Protocol

from app.config.constants import CRITICAL, HIGH
from app.incidents.models import Incident
from app.notifications.base import NotificationProvider
from app.utils.logger import get_logger

logger = get_logger(__name__)


class NotificationHistoryPersistence(Protocol):
    """Protocol for recording notification outcomes."""
    
    def record_notification(self, incident_id: int, method: str, status: str) -> object:
        """Store the outcome of a notification attempt."""
        ...


class NotificationDispatcher:
    """Coordinates dispatching incidents to multiple notification providers."""

    def __init__(
        self,
        providers: list[NotificationProvider],
        history_repo: NotificationHistoryPersistence | None = None,
        min_severity: list[str] | None = None,
    ) -> None:
        """Initialize with providers, an optional history repository, and severity filter."""
        self._providers = [p for p in providers if p.is_enabled()]
        self._history_repo = history_repo
        self._min_severity = min_severity or [HIGH, CRITICAL]

    def notify(self, incident: Incident, incident_id: int | None = None) -> None:
        """Send notifications to all enabled providers for eligible incidents."""
        if incident.severity not in self._min_severity:
            return

        if not self._providers:
            return

        for provider in self._providers:
            status = "SUCCESS"
            try:
                provider.send(incident)
            except Exception as e:  # noqa: BLE001
                status = "FAILED"
                logger.error(
                    f"Notification provider {provider.name} failed for incident {incident_id}: {e}"
                )
            
            if self._history_repo is not None and incident_id is not None:
                try:
                    self._history_repo.record_notification(
                        incident_id=incident_id,
                        method=provider.name,
                        status=status,
                    )
                except Exception as e:  # noqa: BLE001
                    logger.error(f"Failed to persist notification history: {e}")
