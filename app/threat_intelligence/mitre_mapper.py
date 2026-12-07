"""JSON-backed MITRE ATT&CK mapping for detection rules."""

import json
from pathlib import Path
from typing import Final

MITRE_FIELDS: Final = (
    "technique_id",
    "technique_name",
    "tactic",
    "reference_url",
)
UNKNOWN_MAPPING: Final[dict[str, str]] = {
    "technique_id": "Unknown",
    "technique_name": "Unknown",
    "tactic": "Unknown",
    "reference_url": "Unknown",
}


class MITREMapper:
    """Load MITRE ATT&CK metadata and retrieve it by detection rule ID."""

    def __init__(self, mapping_path: Path | str | None = None) -> None:
        """Load mappings from the supplied or packaged JSON mapping file."""
        self._mapping_path = (
            Path(mapping_path)
            if mapping_path is not None
            else Path(__file__).with_name("mitre_mapping.json")
        )
        self._mappings = self.load_mapping()

    def load_mapping(self) -> dict[str, dict[str, str]]:
        """Read and validate the MITRE mapping JSON document."""
        try:
            with self._mapping_path.open(encoding="utf-8") as mapping_file:
                raw_mappings = json.load(mapping_file)
        except FileNotFoundError as error:
            raise FileNotFoundError(
                f"MITRE mapping file not found: {self._mapping_path}"
            ) from error
        except json.JSONDecodeError as error:
            raise ValueError(
                f"Malformed MITRE mapping file '{self._mapping_path}': {error.msg}."
            ) from error

        if not isinstance(raw_mappings, dict):
            raise TypeError(
                f"Malformed MITRE mapping file '{self._mapping_path}': expected an object."
            )

        mappings: dict[str, dict[str, str]] = {}
        for rule_id, mapping in raw_mappings.items():
            if not isinstance(rule_id, str) or not isinstance(mapping, dict):
                continue
            if not all(
                isinstance(mapping.get(field), str) and mapping[field].strip()
                for field in MITRE_FIELDS
            ):
                continue
            mappings[rule_id] = {field: mapping[field] for field in MITRE_FIELDS}
        return mappings

    def get_mapping(self, rule_id: str) -> dict[str, str]:
        """Return metadata for a rule ID, or explicit unknown values when absent."""
        mapping = self._mappings.get(rule_id)
        return dict(mapping) if mapping is not None else dict(UNKNOWN_MAPPING)
