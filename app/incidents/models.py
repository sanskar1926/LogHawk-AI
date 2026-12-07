"""In-memory incident models produced by the processing pipeline."""

from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class Incident:
    """A normalized security incident created from a detected log entry."""

    timestamp: datetime
    source_ip: str
    attack_type: str
    severity: str
    confidence: int
    reason: str
    matched_pattern: str
    raw_log: str
    mitre_technique_id: str = "Unknown"
    mitre_technique_name: str = "Unknown"
    mitre_tactic: str = "Unknown"
    mitre_reference_url: str = "Unknown"
