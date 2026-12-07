import pytest
import re
from app.detectors.regex_detector import RegexDetector
from app.detectors.rule_loader import DetectionRule
from app.parser.models import LogEntry
from datetime import datetime, timezone

@pytest.fixture
def empty_detector():
    detector = RegexDetector()
    detector._rules = []
    return detector

def test_detect_path_default(empty_detector, sample_log_entry):
    rule = DetectionRule(
        id="R1", name="SQLi", description="desc",
        pattern=re.compile(r"union\+select", re.IGNORECASE),
        severity="HIGH", confidence=100
    )
    empty_detector._rules = [rule]
    result = empty_detector.detect(sample_log_entry)
    assert result is not None
    assert result.attack_type == "SQLi"

def test_detect_user_agent(empty_detector, sample_log_entry):
    rule = DetectionRule(
        id="R2", name="Bad UA", description="desc",
        pattern=re.compile(r"Mozilla", re.IGNORECASE),
        severity="MEDIUM", confidence=80,
        target_field="user_agent"
    )
    empty_detector._rules = [rule]
    result = empty_detector.detect(sample_log_entry)
    assert result is not None
    assert result.attack_type == "Bad UA"

def test_detect_status_code(empty_detector, sample_log_entry):
    rule = DetectionRule(
        id="R3", name="Status", description="desc",
        pattern=re.compile(r"200", re.IGNORECASE),
        severity="LOW", confidence=50,
        target_field="status_code"
    )
    empty_detector._rules = [rule]
    result = empty_detector.detect(sample_log_entry)
    assert result is not None
    assert result.attack_type == "Status"

def test_detect_invalid_field(empty_detector, sample_log_entry):
    rule = DetectionRule(
        id="R4", name="Invalid", description="desc",
        pattern=re.compile(r".*", re.IGNORECASE),
        severity="LOW", confidence=50,
        target_field="non_existent_field"
    )
    empty_detector._rules = [rule]
    result = empty_detector.detect(sample_log_entry)
    assert result is None

def test_detect_none(empty_detector, sample_log_entry):
    # LogEntry with no matches
    rule = DetectionRule(
        id="R5", name="No Match", description="desc",
        pattern=re.compile(r"notfound", re.IGNORECASE),
        severity="LOW", confidence=50
    )
    empty_detector._rules = [rule]
    result = empty_detector.detect(sample_log_entry)
    assert result is None
