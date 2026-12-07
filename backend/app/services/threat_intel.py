from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from sqlalchemy import select, func, desc

from app.database.models import Incident as IncidentRecord
from app.database.models import AttackerProfile as AttackerProfileRecord

from backend.app.schemas.threat_intel import (
    ThreatIntelDataResponse,
    ThreatIntelData,
    TopSummary,
    ThreatMetric,
    AttackSourceAnalysis,
    NameCount,
    IpCount,
    IOC,
    TopAttacker,
    TimelineEvent,
    ThreatDistribution,
    NameValue
)

class ThreatIntelService:
    def __init__(self, db: Session):
        self.db = db

    def get_threat_intel_data(self) -> ThreatIntelDataResponse:
        now = datetime.now(timezone.utc)
        yesterday = now - timedelta(days=1)
        
        # 1. Top Summary
        today_count = self.db.query(func.count(IncidentRecord.id)).filter(IncidentRecord.timestamp >= yesterday).scalar() or 0
        total_count = self.db.query(func.count(IncidentRecord.id)).scalar() or 0
        
        # Calculate general threat level based on critical incidents today
        critical_today = self.db.query(func.count(IncidentRecord.id)).filter(
            IncidentRecord.timestamp >= yesterday,
            func.lower(IncidentRecord.severity) == "critical"
        ).scalar() or 0
        
        threat_level = "Low"
        if critical_today > 10:
            threat_level = "Critical"
        elif critical_today > 0 or today_count > 100:
            threat_level = "High"
        elif today_count > 50:
            threat_level = "Medium"

        top_summary = TopSummary(
            threatLevel=threat_level,
            todayThreatCount=f"{today_count:,}",
            lastUpdated=now.isoformat()
        )

        # 2. Metrics
        known_attackers = self.db.query(func.count(AttackerProfileRecord.id)).scalar() or 0
        suspicious_ips = self.db.query(func.count(func.distinct(IncidentRecord.source_ip))).scalar() or 0
        attack_categories = self.db.query(func.count(func.distinct(IncidentRecord.attack_type))).scalar() or 0
        mitre_techniques = self.db.query(func.count(func.distinct(IncidentRecord.mitre_technique_id))).filter(IncidentRecord.mitre_technique_id.isnot(None)).scalar() or 0
        
        avg_risk = self.db.query(func.avg(AttackerProfileRecord.threat_score)).scalar() or 0
        avg_risk = min(float(avg_risk), 100.0)
        
        metrics = [
            ThreatMetric(label="Known Attackers", value=str(known_attackers), trend="Active", isPositive=False),
            ThreatMetric(label="Suspicious IPs", value=str(suspicious_ips), trend="Active", isPositive=False),
            ThreatMetric(label="Countries Detected", value="Unknown", trend="N/A", isPositive=True),
            ThreatMetric(label="Attack Categories", value=str(attack_categories), trend="Active", isPositive=False),
            ThreatMetric(label="MITRE Techniques", value=str(mitre_techniques), trend="Active", isPositive=False),
            ThreatMetric(label="Average Risk Score", value=f"{avg_risk:.1f}/100", trend="Active", isPositive=False),
            ThreatMetric(label="Repeat Attackers", value=str(self.db.query(func.count(AttackerProfileRecord.id)).filter(AttackerProfileRecord.incident_count > 1).scalar() or 0), trend="Active", isPositive=False),
            ThreatMetric(label="Total Incidents", value=f"{total_count:,}", trend="Active", isPositive=False)
        ]

        # 3. Attack Source Analysis
        # Top IPs
        top_ips_query = self.db.query(
            IncidentRecord.source_ip, 
            func.count(IncidentRecord.id).label('count')
        ).group_by(IncidentRecord.source_ip).order_by(desc('count')).limit(5).all()
        top_ips = [IpCount(ip=row[0], count=row[1]) for row in top_ips_query]

        # Top Attack Types
        top_attacks_query = self.db.query(
            IncidentRecord.attack_type, 
            func.count(IncidentRecord.id).label('count')
        ).group_by(IncidentRecord.attack_type).order_by(desc('count')).limit(5).all()
        top_attack_types = [NameCount(name=row[0], count=row[1]) for row in top_attacks_query]

        # Top Rules
        top_rules_query = self.db.query(
            IncidentRecord.detected_by, 
            func.count(IncidentRecord.id).label('count')
        ).group_by(IncidentRecord.detected_by).order_by(desc('count')).limit(5).all()
        top_rules = [NameCount(name=row[0], count=row[1]) for row in top_rules_query]

        source_analysis = AttackSourceAnalysis(
            topCountries=[], # No GeoIP currently
            topIps=top_ips,
            topDestinations=[], # No specific destination field other than host/asset in real schema right now
            topUserAgents=[], # No UA logged currently
            topAttackTypes=top_attack_types,
            topRules=top_rules
        )

        # 4. IOCs
        sev_lower = func.lower(IncidentRecord.severity)
        recent_iocs_query = self.db.query(
            IncidentRecord.source_ip,
            IncidentRecord.attack_type,
            func.max(IncidentRecord.timestamp).label('last_seen'),
            func.min(IncidentRecord.timestamp).label('first_seen'),
            sev_lower.label('severity'),
            func.max(IncidentRecord.confidence).label('confidence')
        ).group_by(IncidentRecord.source_ip, IncidentRecord.attack_type, sev_lower).order_by(desc('last_seen')).limit(5).all()
        
        iocs = []
        for i, row in enumerate(recent_iocs_query):
            iocs.append(IOC(
                id=f"ioc-{i}",
                type="IP",
                value=row[0],
                category=row[1],
                severity=row[4].capitalize(),
                confidence=f"{row[5]}%",
                firstSeen=row[3].isoformat(),
                lastSeen=row[2].isoformat(),
                status="Active"
            ))

        # 5. Top Attackers
        top_attackers_query = self.db.query(AttackerProfileRecord).order_by(desc(AttackerProfileRecord.threat_score)).limit(5).all()
        top_attackers = []
        for atk in top_attackers_query:
            top_attackers.append(TopAttacker(
                id=f"atk-{atk.id}",
                attacker="Unattributed", # Do not fake APT
                country="Unknown", # No GeoIP
                attackCount=atk.incident_count,
                primaryTechnique=atk.known_attacks.split(',')[0] if atk.known_attacks else "Unknown",
                riskScore=min(int(atk.threat_score), 100),
                lastActivity=atk.last_seen.isoformat(),
                status="Active"
            ))

        # 6. Timeline
        # Group by hour for the last 24h
        timeline_query = self.db.query(
            func.strftime('%H:00', IncidentRecord.timestamp).label('hour'),
            func.count(IncidentRecord.id).label('count')
        ).filter(IncidentRecord.timestamp >= yesterday).group_by('hour').order_by('hour').all()
        
        timeline = [TimelineEvent(time=row[0], events=row[1]) for row in timeline_query]

        # 7. Distribution
        dist_attacks = [NameValue(name=row[0], value=row[1]) for row in top_attacks_query]
        
        dist_tactics_query = self.db.query(
            IncidentRecord.mitre_tactic, 
            func.count(IncidentRecord.id).label('count')
        ).filter(IncidentRecord.mitre_tactic.isnot(None)).group_by(IncidentRecord.mitre_tactic).order_by(desc('count')).limit(5).all()
        dist_tactics = [NameValue(name=row[0], value=row[1]) for row in dist_tactics_query]

        dist_sev_lower = func.lower(IncidentRecord.severity)
        dist_risks_query = self.db.query(
            dist_sev_lower.label('severity'),
            func.count(IncidentRecord.id).label('count')
        ).group_by(dist_sev_lower).all()
        dist_risks = [NameValue(name=(row[0] or "unknown").capitalize(), value=row[1]) for row in dist_risks_query]

        distribution = ThreatDistribution(
            attackTypes=dist_attacks,
            countries=[], # Unknown
            mitreTactics=dist_tactics,
            riskLevels=dist_risks
        )

        # 8. Recommended Actions
        actions = []
        if top_ips:
            actions.append(f"Block high-risk IP {top_ips[0].ip} at the perimeter firewall.")
        if critical_today > 0:
            actions.append("Investigate recent critical incidents immediately.")
        if not actions:
            actions.append("System operating normally. No immediate actions required.")

        data = ThreatIntelData(
            topSummary=top_summary,
            metrics=metrics,
            sourceAnalysis=source_analysis,
            iocs=iocs,
            topAttackers=top_attackers,
            timeline=timeline,
            distribution=distribution,
            recommendedActions=actions
        )

        return ThreatIntelDataResponse(success=True, data=data)
