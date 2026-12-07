import pytest
from datetime import datetime, timezone
from app.database.repository import IncidentRepository, AttackerProfileRepository
from app.incidents.models import Incident

@pytest.fixture
def repo(db_session):
    return IncidentRepository(db_session)

@pytest.fixture
def profile_repo(db_session):
    return AttackerProfileRepository(db_session)

def test_save_incident(repo, profile_repo):
    incident = Incident(
        timestamp=datetime.now(timezone.utc),
        source_ip="192.168.1.100",
        attack_type="SQL Injection",
        severity="HIGH",
        confidence=90,
        reason="Found union select",
        matched_pattern="union+select",
        raw_log="raw log line"
    )
    record = repo.save_incident(incident)
    
    assert record.id is not None
    assert record.source_ip == "192.168.1.100"
    assert record.attack_type == "SQL Injection"
    
    profile = profile_repo._find_by_ip("192.168.1.100")
    assert profile is not None
    assert profile.incident_count == 1
    assert profile.threat_score == 30

def test_attacker_profile_aggregation(repo, profile_repo):
    incident = Incident(
        timestamp=datetime.now(timezone.utc),
        source_ip="192.168.1.101",
        attack_type="SQL Injection",
        severity="LOW",
        confidence=90,
        reason="Found union select",
        matched_pattern="union+select",
        raw_log="raw log line"
    )
    repo.save_incident(incident)
    profile = profile_repo._find_by_ip("192.168.1.101")
    assert profile.incident_count == 1
    assert profile.threat_score == 5
    
    repo.save_incident(incident)
    profile = profile_repo._find_by_ip("192.168.1.101")
    assert profile.incident_count == 2
    assert profile.threat_score == 10

def test_mitre_persistence(repo):
    incident = Incident(
        timestamp=datetime.now(timezone.utc),
        source_ip="192.168.1.100",
        attack_type="SQL Injection",
        severity="HIGH",
        confidence=90,
        reason="Found union select",
        matched_pattern="union+select",
        raw_log="raw log line",
        mitre_technique_id="T1190",
        mitre_technique_name="Exploit Public-Facing Application",
        mitre_tactic="Initial Access"
    )
    record = repo.save_incident(incident)
    assert record.mitre_technique_id == "T1190"


def test_dashboard_metrics_mixed_case_severities(repo, profile_repo):
    now = datetime.now(timezone.utc)
    repo.save_incident(Incident(
        timestamp=now,
        source_ip="10.0.0.10",
        attack_type="Brute Force",
        severity="Critical",
        confidence=100,
        reason="Mixed case critical",
        matched_pattern="RULE-002",
        raw_log="log1",
    ))
    repo.save_incident(Incident(
        timestamp=now,
        source_ip="10.0.0.11",
        attack_type="SQL Injection",
        severity="High",
        confidence=90,
        reason="Mixed case high",
        matched_pattern="RULE-004",
        raw_log="log2",
    ))
    repo.save_incident(Incident(
        timestamp=now,
        source_ip="10.0.0.12",
        attack_type="Path Traversal",
        severity="MEDIUM",
        confidence=80,
        reason="Uppercase medium",
        matched_pattern="RULE-005",
        raw_log="log3",
    ))

    metrics = repo.get_dashboard_metrics()
    assert metrics["totalIncidents"] == 3
    assert metrics["criticalIncidents"] == 1
    assert metrics["highIncidents"] == 1
    assert metrics["mediumIncidents"] == 1
    assert metrics["openIncidents"] == 3
    assert profile_repo._find_by_ip("10.0.0.10").threat_score == 50
    assert profile_repo._find_by_ip("10.0.0.11").threat_score == 30
