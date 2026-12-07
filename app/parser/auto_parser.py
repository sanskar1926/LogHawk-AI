"""Composite parser that detects the appropriate format automatically."""

from app.incidents.pipeline import LogParser
from app.parser.models import LogEntry


class AutoDetectParser:
    """Attempts to parse logs using multiple strategies, falling back to a default."""

    def __init__(self, parsers: list[LogParser], fallback: LogParser) -> None:
        """Initialize with a list of candidate parsers and a fallback parser."""
        self._parsers = parsers
        self._fallback = fallback

    def parse_line(self, line: str) -> LogEntry | None:
        """Try all candidate parsers in order, returning the first successful match."""
        for parser in self._parsers:
            entry = parser.parse_line(line)
            if entry is not None:
                return entry
        
        # If auto-detection is not possible, fall back safely to the fallback parser.
        return self._fallback.parse_line(line)
