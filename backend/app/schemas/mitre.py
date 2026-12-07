from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class TopSummary(BaseModel):
    observedTechniques: int
    coveredTechniques: int
    highRiskTechniques: int
    detectionCoverage: int
    lastUpdated: str

class CoverageMetric(BaseModel):
    label: str
    value: str
    trend: str
    isPositive: bool
    isCritical: Optional[bool] = None

class MatrixTechnique(BaseModel):
    id: str
    name: str
    status: str

class MatrixTactic(BaseModel):
    id: str
    name: str
    techniques: List[MatrixTechnique]

class MatrixData(BaseModel):
    tactics: List[MatrixTactic]

class TechniqueDetail(BaseModel):
    id: str
    name: str
    tactic: str
    platform: str
    detectionStatus: str
    severity: str
    incidentCount: int
    coverage: int
    confidence: str
    lastSeen: str
    description: str
    detectionRules: List[str]
    relatedThreats: List[str]
    recommendedActions: List[str]
    detectionNotes: str

class NameValue(BaseModel):
    name: str
    value: int

class IdNameCount(BaseModel):
    id: str
    name: str
    count: int

class DetectionCoverageData(BaseModel):
    byTactic: List[NameValue]
    bySeverity: List[NameValue]
    gaps: List[str]
    unmapped: int
    recentlyObserved: List[IdNameCount]
    frequentlyTriggered: List[IdNameCount]

class ThreatMappingItem(BaseModel):
    technique: str
    threatActor: str
    incident: str
    detectionRule: str
    status: str

class AnalyticsTimeRate(BaseModel):
    time: str
    rate: int

class AnalyticsTimeCount(BaseModel):
    time: str
    count: int

class MITREAnalytics(BaseModel):
    topTechniques: List[NameValue]
    topTactics: List[NameValue]
    successRate: List[AnalyticsTimeRate]
    techniqueFrequency: List[AnalyticsTimeCount]

class SidebarIdNameTime(BaseModel):
    id: str
    name: str
    time: str

class SidebarAlert(BaseModel):
    message: str
    time: str

class SidebarTacticTrend(BaseModel):
    name: str
    count: int
    trend: str

class SidebarHealth(BaseModel):
    score: int
    status: str

class MITRESidebar(BaseModel):
    recentlyObserved: List[SidebarIdNameTime]
    criticalAlerts: List[SidebarAlert]
    improvements: List[str]
    mostActiveTactic: SidebarTacticTrend
    health: SidebarHealth

class MITREData(BaseModel):
    topSummary: TopSummary
    coverageMetrics: List[CoverageMetric]
    matrix: MatrixData
    techniques: List[TechniqueDetail]
    detectionCoverage: DetectionCoverageData
    threatMapping: List[ThreatMappingItem]
    analytics: MITREAnalytics
    sidebar: MITRESidebar

class MITREDataResponse(BaseModel):
    success: bool
    data: MITREData
