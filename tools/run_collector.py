import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.app.database.session import SessionLocal
from backend.app.services.log_collector import LogCollector

def main():
    log_file = os.path.join(os.path.dirname(__file__), "..", "data", "logs", "server.log")
    
    db = SessionLocal()
    try:
        collector = LogCollector(log_file)
        new_incidents = collector.process_new_logs(db)
        print(f"Processed logs successfully. Detections found: {new_incidents}")
    finally:
        db.close()

if __name__ == "__main__":
    main()
