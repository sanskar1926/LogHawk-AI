"""Orchestration of log parsing and deterministic detection."""

from typing import Protocol

from app.detectors.models import DetectionResult
from app.incidents.models import Incident
from app.parser.models import LogEntry
from app.threat_intelligence.mitre_mapper import MITREMapper


class LogParser(Protocol):
    """Define the parser interface required by the processing pipeline."""

    def parse_line(self, line: str) -> LogEntry | None:
        """Convert a raw log line into a structured log entry."""


class LogDetector(Protocol):
    """Define the detector interface required by the processing pipeline."""

    def detect(self, entry: LogEntry) -> DetectionResult | None:
        """Inspect a structured log entry for suspicious activity."""


class IncidentPersistence(Protocol):
    """Define the persistence interface used by the processing pipeline."""

    def save_incident(self, incident: Incident) -> object:
        """Store an incident produced by the processing pipeline."""


class IncidentNotifier(Protocol):
    """Define the notification interface used by the processing pipeline."""

    def notify(self, incident: Incident, incident_id: int | None = None) -> None:
        """Dispatch notifications for the given incident."""


class ProcessingPipeline:
    """Coordinate parsing and detection to produce in-memory incidents."""

    def __init__(
        self,
        parser: LogParser,
        detector: LogDetector,
        repository: IncidentPersistence | None = None,
        mitre_mapper: MITREMapper | None = None,
        notifier: IncidentNotifier | None = None,
    ) -> None:
        """Initialize the pipeline with compatible processing dependencies."""
        self._parser = parser
        self._detector = detector
        self._repository = repository
        self._mitre_mapper = mitre_mapper or MITREMapper()
        self._notifier = notifier

    def process_line(self, line: str) -> Incident | None:
        """Process a raw line and return an incident when suspicious activity exists."""
        entry = self._parser.parse_line(line)
        if entry is None:
            return None

        detection = self._detector.detect(entry)
        if detection is None:
            return None

        mitre_mapping = self._mitre_mapper.get_mapping(detection.rule_id)
        incident = Incident(
            timestamp=entry.timestamp,
            source_ip=entry.ip_address,
            attack_type=detection.attack_type,
            severity=detection.severity,
            confidence=detection.confidence,
            reason=detection.reason,
            matched_pattern=detection.matched_pattern,
            raw_log=entry.raw_line,
            mitre_technique_id=mitre_mapping["technique_id"],
            mitre_technique_name=mitre_mapping["technique_name"],
            mitre_tactic=mitre_mapping["tactic"],
            mitre_reference_url=mitre_mapping["reference_url"],
        )
        
        incident_id = None
        if self._repository is not None:
            record = self._repository.save_incident(incident)
            incident_id = getattr(record, "id", None)

        if self._notifier is not None:
            self._notifier.notify(incident, incident_id)

        return incident
