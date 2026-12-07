import pytest
import os
import re
from unittest.mock import MagicMock, patch
from app.incidents.pipeline import ProcessingPipeline
from app.parser.parser_factory import ParserFactory
from app.detectors.regex_detector import RegexDetector
from app.detectors.rule_loader import DetectionRule
from app.database.repository import IncidentRepository, AttackerProfileRepository, NotificationHistoryRepository
from app.threat_intelligence.mitre_mapper import MITREMapper
from app.notifications.dispatcher import NotificationDispatcher

def test_end_to_end_flow(db_session):
    # 1. Setup Parser
    with patch("app.config.settings.settings.LOG_FORMAT", "apache"):
        parser = ParserFactory.get_parser()
        
    # 2. Setup Detector
    detector = RegexDetector()
    detector._rules = [
        DetectionRule(
            id="R1", name="Path Traversal", description="LFI",
            pattern=re.compile(r"\.\./", re.IGNORECASE),
            severity="HIGH", confidence=100
        )
    ]
    
    # 3. Setup Repositories
    incident_repo = IncidentRepository(db_session)
    profile_repo = AttackerProfileRepository(db_session)
    history_repo = NotificationHistoryRepository(db_session)
    
    # 4. Setup Mapper
    mapper = MITREMapper()
    
    # 5. Setup Dispatcher
    mock_provider = MagicMock()
    mock_provider.name = "TestProvider"
    mock_provider.is_enabled.return_value = True
    mock_provider.send.return_value = (True, None)
    dispatcher = NotificationDispatcher([mock_provider], history_repo=history_repo)
    
    # 6. Build Pipeline
    pipeline = ProcessingPipeline(parser, detector, incident_repo, mapper, dispatcher)
    
    # 7. Run
    line = '192.168.1.50 - - [10/Oct/2026:13:55:36 +0000] "GET /../../etc/passwd HTTP/1.1" 200 1024'
    pipeline.process_line(line)
    
    # 8. Assert DB persistence
    incidents = db_session.query(incident_repo._model).all() if hasattr(incident_repo, "_model") else []
    # Actually wait, IncidentRepository does not expose _model. Let's use IncidentRecord
    from app.database.models import Incident as IncidentRecord
    incidents = db_session.query(IncidentRecord).all()
    assert len(incidents) == 1
    incident = incidents[0]
    assert incident.source_ip == "192.168.1.50"
    assert incident.attack_type == "Path Traversal"
    assert incident.mitre_technique_id is not None  # Enriched by mapper
    
    from app.database.models import AttackerProfile as AttackerProfileRecord
    profiles = db_session.query(AttackerProfileRecord).all()
    assert len(profiles) == 1
    assert profiles[0].ip_address == "192.168.1.50"
    assert profiles[0].threat_score == 30 # HIGH severity = +30
    
    from app.database.models import NotificationHistory as NotificationHistoryRecord
    history = db_session.query(NotificationHistoryRecord).all()
    assert len(history) == 1
    assert history[0].method == "TestProvider"
    assert history[0].status == "SUCCESS"
