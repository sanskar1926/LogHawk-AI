from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field

class AIStructuredContent(BaseModel):
    summary: str
    technical_analysis: str = Field(alias="technicalAnalysis")
    risk: str = Field(alias="riskAssessment")
    mitre_mapping: str = Field(alias="mitreMapping")
    indicators: List[str]
    recommended_actions: List[str] = Field(alias="recommendedActions")
    investigation_steps: List[str] = Field(default_factory=list, alias="investigationSteps")
    affected_assets: List[str] = Field(default_factory=list, alias="affectedAssets")
    references: List[str] = Field(default_factory=list)

    model_config = ConfigDict(populate_by_name=True)

class ConversationMessage(BaseModel):
    id: str
    role: str
    content: str
    structuredContent: Optional[AIStructuredContent] = None
    timestamp: str

class SecurityContext(BaseModel):
    incidentId: Optional[str] = None
    severity: Optional[str] = None
    mitreTechnique: Optional[str] = None
    asset: Optional[str] = None
    source: Optional[str] = None
    detectionTime: Optional[str] = None
    status: Optional[str] = None
    threatLevel: Optional[str] = None
    relatedIoc: Optional[str] = None
    recommendedAction: Optional[str] = None

class ConversationData(BaseModel):
    id: str
    title: str
    preview: str
    timestamp: str
    messages: List[ConversationMessage] = []
    context: Optional[SecurityContext] = None

class CreateConversationRequest(BaseModel):
    title: str
    context: Optional[SecurityContext] = None

class SendMessageRequest(BaseModel):
    id: str
    content: str

class AIStatusResponse(BaseModel):
    enabled: bool
    reachable: bool
    model: str
    model_available: bool

class AnalyzeIncidentRequest(BaseModel):
    incident_id: int
