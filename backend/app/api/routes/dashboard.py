from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database.session import get_db
from backend.app.schemas.dashboard import DashboardMetricsResponse
from backend.app.services.dashboard import DashboardService

router = APIRouter()

@router.get("", response_model=DashboardMetricsResponse)
def get_dashboard(db: Session = Depends(get_db)):
    service = DashboardService(db)
    return service.get_dashboard_data()
