import os
import threading
from sqlalchemy.orm import Session
from backend.app.services.log_parser import LogParser
from backend.app.services.detection_engine import DetectionEngine
from app.database.repository import IncidentRepository, NotificationHistoryRepository
from app.incidents.models import Incident
from backend.app.core.logging import logger

class LogCollector:
    def __init__(self, log_file: str):
        self.log_file = log_file
        self.parser = LogParser()
        self.engine = DetectionEngine()
        
        # We can store offset in a local file so we don't re-process the same logs.
        self.offset_file = log_file + ".offset"
        self._last_offset = 0
        self._lock = threading.Lock()
        self._load_offset()
        self._stop_event = False

    def _load_offset(self):
        if os.path.exists(self.offset_file):
            with open(self.offset_file, "r") as f:
                content = f.read().strip()
                if content.isdigit():
                    self._last_offset = int(content)

    def _save_offset(self, offset: int):
        with open(self.offset_file, "w") as f:
            f.write(str(offset))

    def process_new_logs(self, db: Session) -> int:
        """Reads new lines, processes them, returns count of detections."""
        with self._lock:
            self.incident_repo = IncidentRepository(db)
            self.notification_repo = NotificationHistoryRepository(db)

            if not os.path.exists(self.log_file):
                logger.warning(f"Log file {self.log_file} does not exist.")
                return 0

            detections = 0
            with open(self.log_file, "r") as f:
                f.seek(0, 2)
                current_size = f.tell()

                if current_size < self._last_offset:
                    # File was rotated or truncated
                    self._last_offset = 0

                f.seek(self._last_offset)

                for line in f:
                    if not line.strip():
                        continue

                    event = self.parser.parse_line(line)
                    if not event:
                        continue

                    result = self.engine.process_event(event)
                    if result:
                        self._handle_detection(result)
                        detections += 1

                self._last_offset = f.tell()
                self._save_offset(self._last_offset)

            return detections

    def start_monitoring(self, db: Session, interval: int = 5):
        """Starts continuous monitoring."""
        import time
        self._stop_event = False
        logger.info(f"Starting continuous log monitoring on {self.log_file}")
        while not self._stop_event:
            try:
                self.process_new_logs(db)
            except Exception as e:
                logger.error(f"Error during log processing: {e}")
            time.sleep(interval)
            
    def stop_monitoring(self):
        """Stops continuous monitoring."""
        self._stop_event = True
        logger.info("Stopping continuous log monitoring.")

    def _handle_detection(self, detection):
        # 1. Create Incident model
        incident_model = Incident(
            timestamp=detection.timestamp,
            source_ip=detection.source_ip,
            attack_type=detection.rule_name,
            severity=detection.severity.upper(),
            confidence=100,
            reason=detection.description,
            matched_pattern=detection.rule_id,
            raw_log=detection.raw_log,
            mitre_technique_id=detection.mitre_technique_id,
            mitre_technique_name=detection.mitre_technique_name,
            mitre_tactic=detection.mitre_tactic,
            mitre_reference_url="Unknown"
        )
        
        # 2. Save incident
        record = self.incident_repo.save_incident(incident_model)
        
        # 3. Create Notification if High/Critical
        if detection.severity.lower() in ["high", "critical"]:
            self.notification_repo.record_notification(
                incident_id=record.id,
                method="UI",
                status="Sent"
            )
        logger.info(f"Generated incident {record.id} for detection {detection.rule_id}")
