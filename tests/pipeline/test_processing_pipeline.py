import pytest
from unittest.mock import MagicMock
from app.incidents.pipeline import ProcessingPipeline
from app.detectors.models import DetectionResult

def test_pipeline_no_log_entry():
    parser = MagicMock()
    parser.parse_line.return_value = None
    pipeline = ProcessingPipeline(parser, MagicMock(), MagicMock(), MagicMock(), MagicMock())
    
    pipeline.process_line("invalid line")
    
    parser.parse_line.assert_called_once_with("invalid line")
    pipeline._detector.detect.assert_not_called()

def test_pipeline_no_detection():
    parser = MagicMock()
    detector = MagicMock()
    detector.detect.return_value = None
    pipeline = ProcessingPipeline(parser, detector, MagicMock(), MagicMock(), MagicMock())
    
    pipeline.process_line("valid line")
    
    detector.detect.assert_called_once()
    pipeline._repository.save_incident.assert_not_called()

def test_pipeline_full_flow():
    parser = MagicMock()
    detector = MagicMock()
    repository = MagicMock()
    mapper = MagicMock()
    dispatcher = MagicMock()
    
    detection = DetectionResult(
        attack_type="SQLi",
        severity="HIGH",
        confidence=100,
        reason="desc",
        matched_pattern="union",
        rule_id="R1"
    )
    detector.detect.return_value = detection
    incident = MagicMock()
    repository.save_incident.return_value = incident
    mapper.get_mapping.return_value = {
        "technique_id": "T1190",
        "technique_name": "Exploit Public-Facing Application",
        "tactic": "Initial Access",
        "reference_url": "https://example.com"
    }
    
    pipeline = ProcessingPipeline(parser, detector, repository, mapper, dispatcher)
    pipeline.process_line("valid line")
    
    repository.save_incident.assert_called_once()
    mapper.get_mapping.assert_called_once_with("R1")
    dispatcher.notify.assert_called_once()
