from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class TopSummary(BaseModel):
    threatLevel: str
    todayThreatCount: str
    lastUpdated: str

class ThreatMetric(BaseModel):
    label: str
    value: str
    trend: str
    isPositive: bool

class NameCount(BaseModel):
    name: str
    count: int

class IpCount(BaseModel):
    ip: str
    count: int

class AttackSourceAnalysis(BaseModel):
    topCountries: List[NameCount]
    topIps: List[IpCount]
    topDestinations: List[NameCount]
    topUserAgents: List[NameCount]
    topAttackTypes: List[NameCount]
    topRules: List[NameCount]

class IOC(BaseModel):
    id: str
    type: str
    value: str
    category: str
    severity: str
    confidence: str
    firstSeen: str
    lastSeen: str
    status: str

class TopAttacker(BaseModel):
    id: str
    attacker: str
    country: str
    attackCount: int
    primaryTechnique: str
    riskScore: int
    lastActivity: str
    status: str

class TimelineEvent(BaseModel):
    time: str
    events: int

class NameValue(BaseModel):
    name: str
    value: int

class ThreatDistribution(BaseModel):
    attackTypes: List[NameValue]
    countries: List[NameValue]
    mitreTactics: List[NameValue]
    riskLevels: List[NameValue]

class ThreatIntelData(BaseModel):
    topSummary: TopSummary
    metrics: List[ThreatMetric]
    sourceAnalysis: AttackSourceAnalysis
    iocs: List[IOC]
    topAttackers: List[TopAttacker]
    timeline: List[TimelineEvent]
    distribution: ThreatDistribution
    recommendedActions: List[str]

class ThreatIntelDataResponse(BaseModel):
    success: bool
    data: ThreatIntelData
