"""Data models returned by detection engines."""

from dataclasses import dataclass


@dataclass(frozen=True)
class DetectionResult:
    """A suspicious pattern identified within a parsed log entry."""

    attack_type: str
    severity: str
    confidence: int
    reason: str
    matched_pattern: str
    rule_id: str = ""
