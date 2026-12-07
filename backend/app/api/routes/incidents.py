from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from backend.app.database.session import get_db
from backend.app.services.incidents import IncidentService
from backend.app.schemas.incidents import IncidentListResponse, IncidentDetailResponse

router = APIRouter()

@router.get("", response_model=IncidentListResponse)
def list_incidents(
    page: int = Query(1, ge=1),
    pageSize: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    attackType: Optional[str] = None,
    sortBy: str = Query("timestamp"),
    sortOrder: str = Query("desc"),
    db: Session = Depends(get_db)
):
    """Get paginated and filtered incidents."""
    service = IncidentService(db)
    return service.list_incidents(
        page=page,
        page_size=pageSize,
        search=search,
        severity=severity,
        status=status,
        attack_type=attackType,
        sort_by=sortBy,
        sort_order=sortOrder
    )

@router.get("/{incident_id}", response_model=IncidentDetailResponse)
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    """Get detailed information for a single incident."""
    service = IncidentService(db)
    return service.get_incident(incident_id)
