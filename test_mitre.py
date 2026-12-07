from backend.app.database.session import SessionLocal
from backend.app.services.mitre import MITREService
import json

db = SessionLocal()
try:
    service = MITREService(db)
    result = service.get_mitre_data()
    print("MITRE DATA SUCCESS!")
    # print(result.model_dump_json(indent=2)[:500])
    
    # test detail
    tech_result = service.get_technique_details("T1190")
    print("TECHNIQUE DETAIL SUCCESS!")
    print(tech_result.model_dump_json(indent=2))
finally:
    db.close()
