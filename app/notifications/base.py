"""Base interfaces for the notification system."""

from typing import Protocol

from app.incidents.models import Incident


class NotificationProvider(Protocol):
    """Protocol for all notification delivery channels."""

    @property
    def name(self) -> str:
        """Return the identifier for this provider."""
        ...

    def is_enabled(self) -> bool:
        """Return True if this provider is currently configured to run."""
        ...

    def send(self, incident: Incident) -> None:
        """Dispatch a notification for the given incident."""
        ...
