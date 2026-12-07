"""Loading and validation utilities for configurable detection rules."""

import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any, ClassVar


@dataclass(frozen=True)
class DetectionRule:
    """A validated detection rule with a regex compiled for reuse."""

    id: str
    name: str
    description: str
    pattern: re.Pattern[str]
    severity: str
    confidence: int
    target_field: str = "path"


class RuleLoader:
    """Load enabled, valid detection rules from a JSON configuration file."""

    _REQUIRED_FIELDS: ClassVar[frozenset[str]] = frozenset({
        "id",
        "name",
        "description",
        "regex",
        "severity",
        "confidence",
        "enabled",
    })

    def __init__(self, rules_path: Path | str | None = None) -> None:
        """Initialize the loader with the supplied or packaged rules file path."""
        self._rules_path = (
            Path(rules_path)
            if rules_path is not None
            else Path(__file__).with_name("rules.json")
        )

    def load_rules(self) -> list[DetectionRule]:
        """Return all enabled and valid rules in their JSON-defined order.

        Missing files and invalid JSON document structures raise clear exceptions.
        Individual invalid rules are ignored so a single bad rule cannot disable
        other valid rules.
        """
        rule_data = self._read_rule_file()
        if not isinstance(rule_data, list):
            raise TypeError(
                f"Malformed rule file '{self._rules_path}': expected a JSON array."
            )

        rules: list[DetectionRule] = []
        for raw_rule in rule_data:
            rule = self._build_rule(raw_rule)
            if rule is not None:
                rules.append(rule)
        return rules

    def _read_rule_file(self) -> Any:
        """Read and decode the configured JSON rule file."""
        try:
            with self._rules_path.open(encoding="utf-8") as rule_file:
                return json.load(rule_file)
        except FileNotFoundError as error:
            raise FileNotFoundError(
                f"Detection rule file not found: {self._rules_path}"
            ) from error
        except json.JSONDecodeError as error:
            raise ValueError(
                f"Malformed detection rule file '{self._rules_path}': {error.msg}."
            ) from error

    def _build_rule(self, raw_rule: object) -> DetectionRule | None:
        """Validate, compile, and return an enabled rule or ignore it."""
        if not isinstance(raw_rule, dict) or not self._REQUIRED_FIELDS <= raw_rule.keys():
            return None
        if raw_rule["enabled"] is not True:
            return None

        string_fields = ("id", "name", "description", "regex", "severity")
        if any(
            not isinstance(raw_rule[field], str) or not raw_rule[field].strip()
            for field in string_fields
        ):
            return None
        confidence = raw_rule["confidence"]
        if isinstance(confidence, bool) or not isinstance(confidence, int):
            return None

        target_field = raw_rule.get("target_field", "path")
        if not isinstance(target_field, str) or not target_field.strip():
            return None

        try:
            pattern = re.compile(raw_rule["regex"], re.IGNORECASE)
        except re.error:
            return None

        return DetectionRule(
            id=raw_rule["id"],
            name=raw_rule["name"],
            description=raw_rule["description"],
            pattern=pattern,
            severity=raw_rule["severity"],
            confidence=confidence,
            target_field=target_field,
        )
