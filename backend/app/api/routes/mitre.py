from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database.session import get_db
from backend.app.services.mitre import MITREService
from backend.app.schemas.mitre import MITREDataResponse
from backend.app.schemas.mitre_technique import TechniqueDetailResponse

router = APIRouter()

@router.get("", response_model=MITREDataResponse)
def get_mitre_data(db: Session = Depends(get_db)):
    """Retrieve all MITRE ATT&CK intelligence data derived from local observations."""
    service = MITREService(db)
    return service.get_mitre_data()

@router.get("/techniques/{technique_id}", response_model=TechniqueDetailResponse)
def get_mitre_technique(technique_id: str, db: Session = Depends(get_db)):
    """Retrieve specific MITRE technique observation details."""
    service = MITREService(db)
    return service.get_technique_details(technique_id)
