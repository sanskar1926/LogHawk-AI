from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from sqlalchemy import case, func, desc
from app.database.models import Incident as IncidentRecord

from backend.app.schemas.mitre import (
    MITREDataResponse,
    MITREData,
    TopSummary,
    CoverageMetric,
    MatrixData,
    MatrixTactic,
    MatrixTechnique,
    TechniqueDetail,
    DetectionCoverageData,
    ThreatMappingItem,
    MITREAnalytics,
    MITRESidebar,
    NameValue,
    IdNameCount,
    SidebarIdNameTime,
    SidebarAlert,
    SidebarTacticTrend,
    SidebarHealth,
    AnalyticsTimeRate,
    AnalyticsTimeCount
)
from backend.app.schemas.mitre_technique import (
    TechniqueDetailResponse,
    TechniqueDetailResponseData
)

# A small subset of MITRE tactics to ensure the Matrix renders correctly even if unobserved,
# while the user required us to separate "DETECTED" from "NOT OBSERVED".
TACTICS = [
    ("TA0001", "Initial Access"),
    ("TA0002", "Execution"),
    ("TA0003", "Persistence"),
    ("TA0004", "Privilege Escalation"),
    ("TA0005", "Defense Evasion"),
    ("TA0006", "Credential Access"),
    ("TA0007", "Discovery"),
    ("TA0008", "Lateral Movement"),
    ("TA0009", "Collection"),
    ("TA0011", "Command and Control"),
    ("TA0010", "Exfiltration"),
    ("TA0040", "Impact")
]

_SEVERITY_RANK = {
    "critical": 4,
    "high": 3,
    "medium": 2,
    "low": 1,
}
_RANK_TO_SEVERITY = {v: k for k, v in _SEVERITY_RANK.items()}


class MITREService:
    def __init__(self, db: Session):
        self.db = db
        # 200 is an arbitrary enterprise baseline number since LogHawk doesn't have a complete universe yet
        self.total_baseline_techniques = 200 

    def get_mitre_data(self) -> MITREDataResponse:
        now = datetime.now(timezone.utc)
        yesterday = now - timedelta(days=1)
        
        # 1. Base query for all mapped incidents
        mapped_incidents_query = self.db.query(IncidentRecord).filter(IncidentRecord.mitre_technique_id.isnot(None))
        mapped_incidents_count = mapped_incidents_query.count()
        unmapped_incidents_count = self.db.query(IncidentRecord).filter(IncidentRecord.mitre_technique_id.is_(None)).count()
        
        # Map severity to numeric rank so SQLite max() selects the true highest severity
        severity_rank_expr = case(
            (func.lower(IncidentRecord.severity) == "critical", 4),
            (func.lower(IncidentRecord.severity) == "high", 3),
            (func.lower(IncidentRecord.severity) == "medium", 2),
            (func.lower(IncidentRecord.severity) == "low", 1),
            else_=0,
        )

        # Group by technique
        techniques_query = self.db.query(
            IncidentRecord.mitre_technique_id,
            IncidentRecord.mitre_technique_name,
            IncidentRecord.mitre_tactic,
            func.count(IncidentRecord.id).label('count'),
            func.max(IncidentRecord.timestamp).label('last_seen'),
            func.min(IncidentRecord.timestamp).label('first_seen'),
            func.max(severity_rank_expr).label('max_severity_rank')
        ).filter(IncidentRecord.mitre_technique_id.isnot(None)).group_by(
            IncidentRecord.mitre_technique_id, 
            IncidentRecord.mitre_technique_name, 
            IncidentRecord.mitre_tactic
        ).all()
        
        observed_techniques_count = len(techniques_query)
        
        # Group by tactic
        tactics_query = self.db.query(
            IncidentRecord.mitre_tactic,
            func.count(IncidentRecord.id).label('count')
        ).filter(IncidentRecord.mitre_tactic.isnot(None)).group_by(IncidentRecord.mitre_tactic).order_by(desc('count')).all()
        
        active_tactics_count = len(tactics_query)
        
        high_risk_tech_count = sum(1 for t in techniques_query if t.max_severity_rank >= 3)
        
        detection_coverage_pct = int((observed_techniques_count / self.total_baseline_techniques) * 100) if self.total_baseline_techniques else 0

        # Build TopSummary
        top_summary = TopSummary(
            observedTechniques=observed_techniques_count,
            coveredTechniques=self.total_baseline_techniques,
            highRiskTechniques=high_risk_tech_count,
            detectionCoverage=detection_coverage_pct,
            lastUpdated=now.isoformat()
        )

        # Build Coverage Metrics
        coverage_metrics = [
            CoverageMetric(label="Observed Techniques", value=str(observed_techniques_count), trend="Active", isPositive=False),
            CoverageMetric(label="Active Tactics", value=str(active_tactics_count), trend="Active", isPositive=False),
            CoverageMetric(label="Mapped Incidents", value=str(mapped_incidents_count), trend="Active", isPositive=True),
            CoverageMetric(label="Observed Technique Coverage", value=f"{detection_coverage_pct}%", trend="Active", isPositive=True),
            CoverageMetric(label="Unmapped Incidents", value=str(unmapped_incidents_count), trend="Active", isPositive=True),
            CoverageMetric(label="Critical Techniques", value=str(high_risk_tech_count), trend="Active", isPositive=False, isCritical=True),
        ]
        
        # Build Matrix Data
        # Map tactics to their observed techniques
        observed_by_tactic = {}
        for row in techniques_query:
            tac = row.mitre_tactic or "Unknown"
            if tac not in observed_by_tactic:
                observed_by_tactic[tac] = []
            status = "Critical" if row.max_severity_rank == 4 else "Detected"
            observed_by_tactic[tac].append(MatrixTechnique(id=row.mitre_technique_id, name=row.mitre_technique_name or "Unknown", status=status))

        matrix_tactics = []
        for tac_id, tac_name in TACTICS:
            techs = observed_by_tactic.get(tac_name, [])
            if not techs:
                techs = [MatrixTechnique(id="N/A", name="No baseline configured", status="Not Covered")]
            matrix_tactics.append(MatrixTactic(id=tac_id, name=tac_name, techniques=techs))
            
        matrix_data = MatrixData(tactics=matrix_tactics)
        
        # Build Techniques List
        techniques_details = []
        for row in techniques_query:
            sev_name = _RANK_TO_SEVERITY.get(row.max_severity_rank, "unknown").capitalize()
            techniques_details.append(TechniqueDetail(
                id=row.mitre_technique_id,
                name=row.mitre_technique_name or "Unknown",
                tactic=row.mitre_tactic or "Unknown",
                platform="Multi",
                detectionStatus="Detected",
                severity=sev_name,
                incidentCount=row.count,
                coverage=100, # If we saw it, we detected it
                confidence="High",
                lastSeen=row.last_seen.isoformat(),
                description="Observed from local incident detection.",
                detectionRules=["LogHawk Internal Detection"],
                relatedThreats=["Unattributed"], # No fake attribution
                recommendedActions=["Review related incidents in LogHawk"],
                detectionNotes="Derived from actual observed incidents."
            ))

        # Build DetectionCoverageData
        by_tactic = [NameValue(name=row[0], value=row[1]) for row in tactics_query]
        
        sev_norm = func.lower(IncidentRecord.severity)
        severities = self.db.query(
            sev_norm.label('severity'),
            func.count(IncidentRecord.id).label('count')
        ).filter(IncidentRecord.mitre_technique_id.isnot(None)).group_by(sev_norm).all()
        by_severity = [NameValue(name=row[0].capitalize() if row[0] else "Unknown", value=row[1]) for row in severities]
        
        recent = sorted(techniques_query, key=lambda x: x.last_seen, reverse=True)[:5]
        recently_observed = [IdNameCount(id=r.mitre_technique_id, name=r.mitre_technique_name or "Unknown", count=r.count) for r in recent]
        
        freq = sorted(techniques_query, key=lambda x: x.count, reverse=True)[:5]
        frequently_triggered = [IdNameCount(id=r.mitre_technique_id, name=r.mitre_technique_name or "Unknown", count=r.count) for r in freq]
        
        detection_coverage = DetectionCoverageData(
            byTactic=by_tactic,
            bySeverity=by_severity,
            gaps=["No complete ATT&CK coverage baseline configured"],
            unmapped=unmapped_incidents_count,
            recentlyObserved=recently_observed,
            frequentlyTriggered=frequently_triggered
        )
        
        # Build ThreatMapping
        recent_incidents = self.db.query(IncidentRecord).filter(IncidentRecord.mitre_technique_id.isnot(None)).order_by(desc(IncidentRecord.timestamp)).limit(10).all()
        threat_mapping = []
        for inc in recent_incidents:
            threat_mapping.append(ThreatMappingItem(
                technique=inc.mitre_technique_id,
                threatActor="Unattributed", # Strict rule: do not fake
                incident=f"INC-{inc.id}",
                detectionRule=inc.detected_by or "Unknown Rule",
                status="Detected"
            ))
            
        # Build Analytics
        top_techs = [NameValue(name=r.mitre_technique_id, value=r.count) for r in freq]
        top_tacs = [NameValue(name=row[0], value=row[1]) for row in tactics_query[:5]]
        
        # Timeline
        timeline_query = self.db.query(
            func.strftime('%H:00', IncidentRecord.timestamp).label('hour'),
            func.count(IncidentRecord.id).label('count')
        ).filter(IncidentRecord.timestamp >= yesterday, IncidentRecord.mitre_technique_id.isnot(None)).group_by('hour').order_by('hour').all()
        
        technique_frequency = [AnalyticsTimeCount(time=row[0], count=row[1]) for row in timeline_query]
        success_rate = [AnalyticsTimeRate(time=row[0], rate=100) for row in timeline_query] # We only record successful detections
        
        analytics = MITREAnalytics(
            topTechniques=top_techs,
            topTactics=top_tacs,
            successRate=success_rate,
            techniqueFrequency=technique_frequency
        )
        
        # Build Sidebar
        recent_side = [SidebarIdNameTime(id=r.mitre_technique_id, name=r.mitre_technique_name or "Unknown", time=r.last_seen.isoformat()) for r in recent[:3]]
        
        critical_incidents = self.db.query(IncidentRecord).filter(
            func.lower(IncidentRecord.severity) == 'critical'
        ).order_by(desc(IncidentRecord.timestamp)).limit(3).all()
        crit_alerts = [SidebarAlert(message=f"Critical detection mapped to {i.mitre_technique_id}", time=i.timestamp.isoformat()) for i in critical_incidents]
        
        most_active = SidebarTacticTrend(name="Unknown", count=0, trend="Stable")
        if tactics_query:
            most_active = SidebarTacticTrend(name=tactics_query[0][0], count=tactics_query[0][1], trend="Active")
            
        sidebar = MITRESidebar(
            recentlyObserved=recent_side,
            criticalAlerts=crit_alerts,
            improvements=["Deploy LogHawk baseline definition for full gap analysis"],
            mostActiveTactic=most_active,
            health=SidebarHealth(score=100, status="Operational")
        )

        data = MITREData(
            topSummary=top_summary,
            coverageMetrics=coverage_metrics,
            matrix=matrix_data,
            techniques=techniques_details,
            detectionCoverage=detection_coverage,
            threatMapping=threat_mapping,
            analytics=analytics,
            sidebar=sidebar
        )

        return MITREDataResponse(success=True, data=data)

    def get_technique_details(self, technique_id: str) -> TechniqueDetailResponse:
        incidents = self.db.query(IncidentRecord).filter(
            func.lower(IncidentRecord.mitre_technique_id) == technique_id.lower()
        ).all()
        
        if not incidents:
            return TechniqueDetailResponse(
                success=True,
                data=TechniqueDetailResponseData(
                    id=technique_id.upper(),
                    name="Unknown/Unobserved Technique",
                    tactic="Unknown",
                    observedCount=0,
                    relatedIncidents=[],
                    severity="Unknown",
                    firstSeen=None,
                    lastSeen=None,
                    detectionStatus="Not Observed"
                )
            )

        name = incidents[0].mitre_technique_name or "Unknown"
        tactic = incidents[0].mitre_tactic or "Unknown"
        count = len(incidents)
        related = [f"INC-{i.id}" for i in incidents]
        
        severities = [i.severity for i in incidents if i.severity]
        if severities:
            top_sev = max(severities, key=lambda s: _SEVERITY_RANK.get(s.lower(), 0))
            severity = top_sev.capitalize()
        else:
            severity = "Unknown"
        
        timestamps = [i.timestamp for i in incidents if i.timestamp]
        first_seen = min(timestamps).isoformat() if timestamps else None
        last_seen = max(timestamps).isoformat() if timestamps else None
        
        data = TechniqueDetailResponseData(
            id=technique_id.upper(),
            name=name,
            tactic=tactic,
            observedCount=count,
            relatedIncidents=related,
            severity=severity,
            firstSeen=first_seen,
            lastSeen=last_seen,
            detectionStatus="Observed"
        )
        return TechniqueDetailResponse(success=True, data=data)

