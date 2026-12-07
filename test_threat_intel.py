from backend.app.database.session import SessionLocal
from backend.app.services.threat_intel import ThreatIntelService
import json

db = SessionLocal()
try:
    service = ThreatIntelService(db)
    result = service.get_threat_intel_data()
    print(result.model_dump_json(indent=2))
finally:
    db.close()
