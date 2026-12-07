from typing import Optional
from pydantic import BaseModel
from typing import List

class TechniqueDetailResponseData(BaseModel):
    id: str
    name: str
    tactic: str
    observedCount: int
    relatedIncidents: List[str]
    severity: str
    firstSeen: Optional[str]
    lastSeen: Optional[str]
    detectionStatus: str

class TechniqueDetailResponse(BaseModel):
    success: bool
    data: TechniqueDetailResponseData
