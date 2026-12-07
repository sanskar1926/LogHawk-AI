from pydantic import BaseModel, Field
from datetime import datetime

class DashboardMetricsResponse(BaseModel):
    totalIncidents: int = Field(..., description="Total number of incidents")
    criticalIncidents: int = Field(..., description="Number of critical severity incidents")
    highIncidents: int = Field(..., description="Number of high severity incidents")
    mediumIncidents: int = Field(..., description="Number of medium severity incidents")
    lowIncidents: int = Field(..., description="Number of low severity incidents")
    resolvedIncidents: int = Field(..., description="Number of resolved incidents")
    openIncidents: int = Field(..., description="Number of open/active incidents")
    todayIncidents: int = Field(..., description="Number of incidents detected today")
    systemHealth: str = Field(..., description="Current system health status")
    lastUpdated: str = Field(..., description="ISO 8601 timestamp of last update")
