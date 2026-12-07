"""Regular-expression-based detection using configurable external rules."""

from app.detectors.models import DetectionResult
from app.detectors.rule_loader import RuleLoader
from app.parser.models import LogEntry


class RegexDetector:
    """Identify known suspicious request patterns in parsed Apache log entries."""

    def __init__(self, rule_loader: RuleLoader | None = None) -> None:
        """Load enabled detection rules once when the detector is created."""
        self._rules = (rule_loader or RuleLoader()).load_rules()

    def detect(self, entry: LogEntry) -> DetectionResult | None:
        """Return the first suspicious pattern found in a log entry's target attribute."""
        for rule in self._rules:
            target_value = getattr(entry, rule.target_field, None)
            if target_value is None:
                continue

            target_str = str(target_value)
            match = rule.pattern.search(target_str)
            if match is not None:
                return DetectionResult(
                    attack_type=rule.name,
                    severity=rule.severity,
                    confidence=rule.confidence,
                    reason=rule.description,
                    matched_pattern=match.group(0),
                    rule_id=rule.id,
                )

        return None
