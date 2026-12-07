"""Parser for Apache Combined Log Format entries."""

import re
from datetime import datetime

from app.parser.models import LogEntry

APACHE_COMBINED_LOG_PATTERN = re.compile(
    r'^(?P<ip_address>\S+) \S+ \S+ '
    r'\[(?P<timestamp>[^\]]+)\] '
    r'"(?P<method>\S+) (?P<path>\S+) (?P<protocol>[^"]+)" '
    r'(?P<status_code>\d{3}) (?P<response_size>\d+|-) '
    r'"(?P<referer>[^"]*)" '
    r'"(?P<user_agent>[^"]*)"$'
)
APACHE_TIMESTAMP_FORMAT = "%d/%b/%Y:%H:%M:%S %z"


class ApacheCombinedParser:
    """Convert Apache Combined Log Format lines into structured log entries."""

    def parse_line(self, line: str) -> LogEntry | None:
        """Parse one Apache Combined log line, returning ``None`` when malformed."""
        if not isinstance(line, str):
            return None

        match = APACHE_COMBINED_LOG_PATTERN.match(line.strip())
        if match is None:
            return None

        try:
            response_size_value = match.group("response_size")
            response_size = (
                None if response_size_value == "-" else int(response_size_value)
            )
            return LogEntry(
                timestamp=datetime.strptime(
                    match.group("timestamp"),
                    APACHE_TIMESTAMP_FORMAT,
                ).astimezone(),
                ip_address=match.group("ip_address"),
                method=match.group("method"),
                path=match.group("path"),
                protocol=match.group("protocol"),
                status_code=int(match.group("status_code")),
                response_size=response_size,
                raw_line=line,
                user_agent=match.group("user_agent"),
                referer=match.group("referer"),
            )
        except (TypeError, ValueError):
            return None
