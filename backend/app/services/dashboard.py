from sqlalchemy.orm import Session
from datetime import datetime, timezone

from backend.app.schemas.dashboard import DashboardMetricsResponse
from app.database.repository import IncidentRepository
import sqlalchemy.exc
from fastapi import HTTPException


class DashboardService:
    def __init__(self, db_session: Session):
        self.db_session = db_session
        self.repository = IncidentRepository(db_session)

    def get_dashboard_data(self) -> DashboardMetricsResponse:
        try:
            metrics = self.repository.get_dashboard_metrics()
        except sqlalchemy.exc.OperationalError:
            raise HTTPException(status_code=503, detail="Database unavailable")
        
        return DashboardMetricsResponse(
            totalIncidents=metrics["totalIncidents"],
            criticalIncidents=metrics["criticalIncidents"],
            highIncidents=metrics["highIncidents"],
            mediumIncidents=metrics["mediumIncidents"],
            lowIncidents=metrics["lowIncidents"],
            resolvedIncidents=metrics["resolvedIncidents"],
            openIncidents=metrics["openIncidents"],
            todayIncidents=metrics["todayIncidents"],
            systemHealth="Healthy",
            lastUpdated=datetime.now(timezone.utc).isoformat()
        )
