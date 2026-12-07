import os
import json
import pytest
from datetime import datetime
from backend.app.database.session import SessionLocal
from backend.app.services.log_collector import LogCollector
from app.database.models import Incident as IncidentRecord

def test_offset_prevents_duplication(tmp_path):
    # Setup test file
    log_file = tmp_path / "test_server.log"
    
    # Write 1 attack log
    attack_log = {"service": "sshd", "event_type": "login_failed", "user": "root", "src_ip": "10.0.0.1"}
    
    with open(log_file, "a") as f:
        for _ in range(6):
            f.write(json.dumps(attack_log) + "\n")
            
    db = SessionLocal()
    try:
        # First run - should detect 1 incident (brute force rule requires 5)
        collector = LogCollector(str(log_file))
        detections = collector.process_new_logs(db)
        assert detections == 1
        
        # Second run - immediately after, should process 0 new logs and generate 0 incidents
        collector2 = LogCollector(str(log_file))
        detections2 = collector2.process_new_logs(db)
        assert detections2 == 0
        
        # Append 6 more attacks
        with open(log_file, "a") as f:
            for _ in range(6):
                f.write(json.dumps(attack_log) + "\n")
                
        # Third run - should detect 1 new incident from the appended logs
        collector3 = LogCollector(str(log_file))
        detections3 = collector3.process_new_logs(db)
        assert detections3 == 1
        
    finally:
        db.close()
