"""Parser for JSON log entries."""

import json
from datetime import datetime

from app.parser.models import LogEntry

JSON_TIMESTAMP_FORMAT = "%Y-%m-%dT%H:%M:%S%z"


class JsonParser:
    """Convert JSON log lines into structured log entries."""

    def parse_line(self, line: str) -> LogEntry | None:
        """Parse one JSON log line, returning ``None`` when malformed."""
        if not isinstance(line, str):
            return None

        line = line.strip()
        if not line:
            return None

        try:
            data = json.loads(line)
            
            # Allow fallback for optional fields if needed, but LogEntry requires certain fields.
            timestamp_str = data.get("timestamp")
            ip_address = data.get("ip_address")
            method = data.get("method")
            path = data.get("path")
            protocol = data.get("protocol")
            status_code = data.get("status_code")
            response_size = data.get("response_size")

            if None in (timestamp_str, ip_address, method, path, protocol, status_code):
                return None

            return LogEntry(
                timestamp=datetime.strptime(
                    timestamp_str,
                    JSON_TIMESTAMP_FORMAT,
                ).astimezone(),
                ip_address=ip_address,
                method=method,
                path=path,
                protocol=protocol,
                status_code=int(status_code),
                response_size=int(response_size) if response_size is not None else None,
                raw_line=line,
                user_agent=data.get("user_agent", ""),
                referer=data.get("referer", ""),
            )
        except (json.JSONDecodeError, TypeError, ValueError, KeyError):
            return None
