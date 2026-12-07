import pytest
import json
from datetime import datetime, timezone
from backend.app.services.log_parser import LogParser
from backend.app.services.detection_engine import DetectionEngine

def test_normal_log_parsing():
    parser = LogParser()
    raw = json.dumps({"host": "s1", "service": "sshd", "event_type": "login_success", "user": "admin", "src_ip": "192.168.1.5"})
    event = parser.parse_line(raw)
    assert event.service == "sshd"
    assert event.event_type == "login_success"

def test_malformed_log_parsing():
    parser = LogParser()
    event = parser.parse_line("NOT JSON {")
    assert event.event_type == "Unrecognized"

def test_ssh_failed_login_and_brute_force():
    engine = DetectionEngine()
    parser = LogParser()
    
    # 4 failures shouldn't trigger
    for _ in range(4):
        event = parser.parse_line(json.dumps({"service": "sshd", "event_type": "login_failed", "user": "admin", "src_ip": "10.0.0.1"}))
        assert engine.process_event(event) is None
        
    # 5th failure should trigger brute force
    event = parser.parse_line(json.dumps({"service": "sshd", "event_type": "login_failed", "user": "admin", "src_ip": "10.0.0.1"}))
    result = engine.process_event(event)
    assert result is not None
    assert result.rule_id == "RULE-001"

def test_successful_login_after_failures(tmp_path):
    log_file = tmp_path / "test.log"
    log_file.write_text("\n".join([
        json.dumps({"service": "sshd", "event_type": "login_failed", "src_ip": "10.0.0.2"}),
        json.dumps({"service": "sshd", "event_type": "login_failed", "src_ip": "10.0.0.2"}),
        json.dumps({"service": "sshd", "event_type": "login_failed", "src_ip": "10.0.0.2"}),
        json.dumps({"service": "sshd", "event_type": "login_success", "src_ip": "10.0.0.2"})
    ]))

    # Act
    from backend.app.database.session import SessionLocal
    from backend.app.services.log_collector import LogCollector
    db = SessionLocal()
    try:
        collector = LogCollector(str(log_file))
        incidents_created = collector.process_new_logs(db)
        assert incidents_created > 0
    finally:
        db.close()

def test_sql_injection():
    engine = DetectionEngine()
    parser = LogParser()
    event = parser.parse_line(json.dumps({"method": "GET", "path": "/api?q=1' OR 1=1", "src_ip": "10.0.0.3"}))
    result = engine.process_event(event)
    assert result is not None
    assert result.rule_id == "RULE-004"
    
def test_path_traversal():
    engine = DetectionEngine()
    parser = LogParser()
    event = parser.parse_line(json.dumps({"method": "GET", "path": "/download?file=../../../etc/passwd", "src_ip": "10.0.0.3"}))
    result = engine.process_event(event)
    assert result is not None
    assert result.rule_id == "RULE-005"

def test_command_injection():
    engine = DetectionEngine()
    parser = LogParser()
    event = parser.parse_line(json.dumps({"command": "echo hello; cat /etc/shadow", "src_ip": "10.0.0.3"}))
    result = engine.process_event(event)
    assert result is not None
    assert result.rule_id == "RULE-006"

def test_powershell():
    engine = DetectionEngine()
    parser = LogParser()
    event = parser.parse_line(json.dumps({"command": "powershell.exe -ExecutionPolicy Bypass", "src_ip": "10.0.0.3"}))
    result = engine.process_event(event)
    assert result is not None
    assert result.rule_id == "RULE-003"


def test_null_src_ip_does_not_crash():
    engine = DetectionEngine()
    parser = LogParser()
    event = parser.parse_line(json.dumps({"event_type": "login_success", "user": "admin", "src_ip": None}))
    result = engine.process_event(event)
    assert result is not None
    assert result.rule_id == "RULE-009"
    assert result.source_ip == "Unknown"
