"""Repository implementations for LogHawk AI persistence."""

from datetime import datetime, time, timezone
from typing import TYPE_CHECKING

from sqlalchemy import asc, desc, func, or_, select
from sqlalchemy.orm import Session

from app.config.constants import (
    ACTIVE,
    CRITICAL,
    HIGH,
    LOW,
    MEDIUM,
    REGEX,
    RESOLVED,
    SCORE_CRITICAL,
    SCORE_HIGH,
    SCORE_LOW,
    SCORE_MEDIUM,
)
from app.database.models import AttackerProfile as AttackerProfileRecord
from app.database.models import Incident as IncidentRecord
from app.database.models import NotificationHistory as NotificationHistoryRecord
from app.incidents.models import Incident

if TYPE_CHECKING:
    from app.database.models import AIConversation, AIMessage

# Mapping from severity string to its additive threat score contribution.
_SEVERITY_SCORE: dict[str, int] = {
    LOW: SCORE_LOW,
    MEDIUM: SCORE_MEDIUM,
    HIGH: SCORE_HIGH,
    CRITICAL: SCORE_CRITICAL,
}


class AttackerProfileRepository:
    """Persist and retrieve attacker profiles through a SQLAlchemy session."""

    def __init__(self, session: Session) -> None:
        """Initialize the repository with an active SQLAlchemy session."""
        self._session = session

    def upsert_profile(self, incident: Incident) -> AttackerProfileRecord:
        """Create or update the attacker profile for the incident's source IP.

        On first encounter, a new profile is created with counts and timestamps
        derived from the incident. On subsequent encounters, the existing record
        has its incident count incremented, last_seen updated, known_attacks
        list extended, and threat score increased by the severity-weighted delta.
        """
        profile = self._find_by_ip(incident.source_ip)
        if profile is None:
            profile = self._create_profile(incident)
        else:
            self._update_profile(profile, incident)
        return profile

    def list_profiles(self, limit: int = 100) -> list[AttackerProfileRecord]:
        """Return persisted attacker profiles ordered by threat score descending."""
        statement = (
            select(AttackerProfileRecord)
            .order_by(AttackerProfileRecord.threat_score.desc())
            .limit(limit)
        )
        return list(self._session.scalars(statement))

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    def _find_by_ip(self, ip_address: str) -> AttackerProfileRecord | None:
        """Return the profile matching the given IP address, or None."""
        statement = select(AttackerProfileRecord).where(
            AttackerProfileRecord.ip_address == ip_address
        )
        return self._session.scalars(statement).first()

    def _create_profile(self, incident: Incident) -> AttackerProfileRecord:
        """Persist a brand-new attacker profile and return it."""
        now = datetime.now(tz=timezone.utc)
        score = self._score_for(incident.severity)
        profile = AttackerProfileRecord(
            ip_address=incident.source_ip,
            first_seen=now,
            last_seen=now,
            incident_count=1,
            threat_score=float(score),
            known_attacks=incident.attack_type,
        )
        self._session.add(profile)
        self._session.commit()
        self._session.refresh(profile)
        return profile

    def _update_profile(
        self, profile: AttackerProfileRecord, incident: Incident
    ) -> None:
        """Increment counters and recalculate fields on an existing profile."""
        profile.last_seen = datetime.now(tz=timezone.utc)
        profile.incident_count = profile.incident_count + 1
        profile.threat_score = profile.threat_score + self._score_for(
            incident.severity
        )
        profile.known_attacks = self._merge_attack_type(
            profile.known_attacks, incident.attack_type
        )
        self._session.commit()
        self._session.refresh(profile)

    @staticmethod
    def _score_for(severity: str) -> int:
        """Return the threat score increment for a given severity string."""
        return _SEVERITY_SCORE.get(severity.upper(), 0) if severity else 0

    @staticmethod
    def _merge_attack_type(known_attacks: str, new_attack: str) -> str:
        """Return a comma-separated string of unique attack types in encounter order."""
        existing = [a.strip() for a in known_attacks.split(",") if a.strip()]
        if new_attack not in existing:
            existing.append(new_attack)
        return ", ".join(existing)


class IncidentRepository:
    """Persist and retrieve incident records through a SQLAlchemy session."""

    def __init__(self, session: Session) -> None:
        """Initialize the repository with an active SQLAlchemy session."""
        self._session = session
        self._profile_repo = AttackerProfileRepository(session)

    def save_incident(self, incident: Incident) -> IncidentRecord:
        """Store an in-memory incident, update the attacker profile, and return the record."""
        record = IncidentRecord(
            timestamp=incident.timestamp,
            source_ip=incident.source_ip,
            attack_type=incident.attack_type,
            severity=incident.severity,
            confidence=incident.confidence,
            detected_by=REGEX,
            reasoning=incident.reason,
            recommendation=incident.reason,
            status=ACTIVE,
            raw_log=getattr(incident, "raw_log", None),
            mitre_technique_id=incident.mitre_technique_id,
            mitre_technique_name=incident.mitre_technique_name,
            mitre_tactic=incident.mitre_tactic,
            mitre_reference_url=incident.mitre_reference_url,
        )
        self._session.add(record)
        self._session.commit()
        self._session.refresh(record)
        self._profile_repo.upsert_profile(incident)
        return record

    def list_incidents(self, limit: int = 100) -> list[IncidentRecord]:
        """Return persisted incidents ordered from newest to oldest."""
        statement = (
            select(IncidentRecord)
            .order_by(IncidentRecord.timestamp.desc())
            .limit(limit)
        )
        return list(self._session.scalars(statement))

    def get_incident(self, incident_id: int) -> IncidentRecord | None:
        """Return a specific incident by ID."""
        return self._session.get(IncidentRecord, incident_id)

    def list_incidents_paginated(
        self,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        severity: str | None = None,
        status: str | None = None,
        attack_type: str | None = None,
        sort_by: str = "timestamp",
        sort_order: str = "desc"
    ) -> tuple[list[IncidentRecord], int]:
        """Return a tuple of (incidents, total_count) based on filters."""
        statement = select(IncidentRecord)

        if search:
            search_pattern = f"%{search}%"
            statement = statement.where(
                or_(
                    IncidentRecord.source_ip.ilike(search_pattern),
                    IncidentRecord.attack_type.ilike(search_pattern),
                    IncidentRecord.mitre_technique_name.ilike(search_pattern),
                    IncidentRecord.reasoning.ilike(search_pattern),
                )
            )
        
        if severity:
            statement = statement.where(IncidentRecord.severity.ilike(severity))
        
        if status:
            statement = statement.where(IncidentRecord.status.ilike(status))
            
        if attack_type:
            statement = statement.where(IncidentRecord.attack_type.ilike(attack_type))

        # Count total before pagination
        count_stmt = select(func.count()).select_from(statement.subquery())
        total = self._session.scalar(count_stmt) or 0

        # Sorting
        sort_col = getattr(IncidentRecord, sort_by, IncidentRecord.timestamp)
        if sort_order.lower() == "desc":
            statement = statement.order_by(desc(sort_col))
        else:
            statement = statement.order_by(asc(sort_col))

        # Pagination
        statement = statement.offset(skip).limit(limit)
        
        results = list(self._session.scalars(statement))
        return results, total

    def get_dashboard_metrics(self) -> dict:
        """Return aggregated dashboard metrics from the incidents table."""
        # Total incidents
        total = self._session.scalar(select(func.count(IncidentRecord.id))) or 0

        # Severity counts (case-insensitive to support both core constants and backend detections)
        sev_upper = func.upper(IncidentRecord.severity)
        critical = self._session.scalar(select(func.count(IncidentRecord.id)).where(sev_upper == CRITICAL)) or 0
        high = self._session.scalar(select(func.count(IncidentRecord.id)).where(sev_upper == HIGH)) or 0
        medium = self._session.scalar(select(func.count(IncidentRecord.id)).where(sev_upper == MEDIUM)) or 0
        low = self._session.scalar(select(func.count(IncidentRecord.id)).where(sev_upper == LOW)) or 0

        # Status counts
        status_upper = func.upper(IncidentRecord.status)
        open_inc = self._session.scalar(
            select(func.count(IncidentRecord.id)).where(status_upper.in_([ACTIVE, "OPEN"]))
        ) or 0
        resolved_inc = self._session.scalar(
            select(func.count(IncidentRecord.id)).where(status_upper == RESOLVED)
        ) or 0

        # Today's incidents
        now_utc = datetime.now(timezone.utc)
        start_of_day = datetime.combine(now_utc.date(), time.min).replace(tzinfo=timezone.utc)
        today_inc = self._session.scalar(
            select(func.count(IncidentRecord.id)).where(IncidentRecord.timestamp >= start_of_day)
        ) or 0
        
        return {
            "totalIncidents": total,
            "criticalIncidents": critical,
            "highIncidents": high,
            "mediumIncidents": medium,
            "lowIncidents": low,
            "resolvedIncidents": resolved_inc,
            "openIncidents": open_inc,
            "todayIncidents": today_inc,
        }


class NotificationHistoryRepository:
    """Persist notification records through a SQLAlchemy session."""

    def __init__(self, session: Session) -> None:
        """Initialize the repository with an active SQLAlchemy session."""
        self._session = session

    def record_notification(
        self, incident_id: int, method: str, status: str
    ) -> NotificationHistoryRecord:
        """Store the outcome of a notification attempt."""
        record = NotificationHistoryRecord(
            incident_id=incident_id,
            method=method,
            status=status,
        )
        self._session.add(record)
        self._session.commit()
        self._session.refresh(record)
        return record


class AIConversationRepository:
    """Persist AI conversations and messages through a SQLAlchemy session."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def create_conversation(
        self,
        conversation_id: str,
        title: str,
        preview: str,
        context_data: str | None = None,
    ) -> "AIConversation":
        from app.database.models import AIConversation
        record = AIConversation(
            id=conversation_id,
            title=title,
            preview=preview,
            context_data=context_data,
        )
        self._session.add(record)
        self._session.commit()
        self._session.refresh(record)
        return record

    def list_conversations(self) -> list:
        from app.database.models import AIConversation
        statement = select(AIConversation).order_by(AIConversation.timestamp.desc())
        return list(self._session.scalars(statement))

    def get_conversation(self, conversation_id: str):
        from app.database.models import AIConversation
        return self._session.get(AIConversation, conversation_id)

    def delete_conversation(self, conversation_id: str) -> bool:
        from app.database.models import AIMessage
        conv = self.get_conversation(conversation_id)
        if not conv:
            return False
        
        # Delete messages first
        self._session.query(AIMessage).filter(AIMessage.conversation_id == conversation_id).delete()
        self._session.delete(conv)
        self._session.commit()
        return True

    def get_messages(self, conversation_id: str) -> list:
        from app.database.models import AIMessage
        statement = select(AIMessage).where(AIMessage.conversation_id == conversation_id).order_by(AIMessage.timestamp.asc())
        return list(self._session.scalars(statement))

    def add_message(
        self,
        message_id: str,
        conversation_id: str,
        role: str,
        content: str,
        structured_content: str | None = None,
    ) -> "AIMessage":
        from app.database.models import AIMessage
        record = AIMessage(
            id=message_id,
            conversation_id=conversation_id,
            role=role,
            content=content,
            structured_content=structured_content
        )
        self._session.add(record)
        self._session.commit()
        self._session.refresh(record)
        return record

    def update_conversation_preview(self, conversation_id: str, preview: str):
        conv = self.get_conversation(conversation_id)
        if conv:
            conv.preview = preview
            self._session.commit()
            self._session.refresh(conv)
        return conv
