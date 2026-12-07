"""Structured data models produced by log parsers."""

from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class LogEntry:
    """A normalized representation of one parsed web-server log entry."""

    timestamp: datetime
    ip_address: str
    method: str
    path: str
    protocol: str
    status_code: int
    response_size: int | None
    raw_line: str
    user_agent: str = ""
    referer: str = ""

    @property
    def url_path(self) -> str:
        """Return the URL path excluding query parameters."""
        return self.path.split("?", 1)[0] if "?" in self.path else self.path

    @property
    def query_parameters(self) -> str:
        """Return the query parameters string if present, else empty string."""
        return self.path.split("?", 1)[1] if "?" in self.path else ""
