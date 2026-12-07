from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database.session import get_db
from backend.app.services.threat_intel import ThreatIntelService
from backend.app.schemas.threat_intel import ThreatIntelDataResponse

router = APIRouter()

@router.get("", response_model=ThreatIntelDataResponse)
def get_threat_intel(db: Session = Depends(get_db)):
    """Retrieve all threat intelligence data aggregated from local observations."""
    service = ThreatIntelService(db)
    return service.get_threat_intel_data()
