from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

class IncidentTimelineEvent(BaseModel):
    id: str
    time: str
    action: str
    actor: str
    description: Optional[str] = None

class NetworkInfo(BaseModel):
    protocol: str
    sourcePort: int
    destinationPort: int
    bytesSent: int
    bytesReceived: int

class IncidentSchema(BaseModel):
    id: str
    severity: str
    attackType: str
    rule: str
    sourceIp: str
    destination: str
    mitre: str
    mitreTactic: str
    country: str
    time: str
    analyst: str
    status: str
    hostname: str
    description: str
    rawLog: Optional[str] = None
    timeline: List[IncidentTimelineEvent]
    networkInfo: NetworkInfo
    affectedAssets: List[str]

    model_config = ConfigDict(from_attributes=True)

class Pagination(BaseModel):
    page: int
    limit: int
    total: int
    totalPages: int

class IncidentListResponse(BaseModel):
    data: List[IncidentSchema]
    pagination: Pagination
    message: Optional[str] = None
    success: bool = True

class IncidentDetailResponse(BaseModel):
    data: IncidentSchema
    message: Optional[str] = None
    success: bool = True
