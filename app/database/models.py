"""SQLAlchemy ORM models for LogHawk AI persistence."""

from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Incident(Base):
    """A security incident recorded by the application."""

    __tablename__ = "incidents"

    id: Mapped[int] = mapped_column(primary_key=True)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    source_ip: Mapped[str] = mapped_column(String(45), nullable=False)
    attack_type: Mapped[str] = mapped_column(String(255), nullable=False)
    severity: Mapped[str] = mapped_column(String(50), nullable=False)
    confidence: Mapped[int] = mapped_column(Integer, nullable=False)
    detected_by: Mapped[str] = mapped_column(String(100), nullable=False)
    reasoning: Mapped[str] = mapped_column(Text, nullable=False)
    recommendation: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)
    raw_log: Mapped[str | None] = mapped_column(Text, nullable=True)
    mitre_technique_id: Mapped[str | None] = mapped_column(String(50), nullable=True)
    mitre_technique_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    mitre_tactic: Mapped[str | None] = mapped_column(String(255), nullable=True)
    mitre_reference_url: Mapped[str | None] = mapped_column(Text, nullable=True)


class AttackerProfile(Base):
    """A consolidated profile for activity associated with an IP address."""

    __tablename__ = "attacker_profiles"

    id: Mapped[int] = mapped_column(primary_key=True)
    ip_address: Mapped[str] = mapped_column(String(45), unique=True, nullable=False)
    first_seen: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    last_seen: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    incident_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    threat_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    known_attacks: Mapped[str] = mapped_column(Text, nullable=False)


class NotificationHistory(Base):
    """A record of an attempted or completed incident notification."""

    __tablename__ = "notification_history"

    id: Mapped[int] = mapped_column(primary_key=True)
    incident_id: Mapped[int] = mapped_column(
        ForeignKey("incidents.id"),
        nullable=False,
    )
    method: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)
    sent_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    is_read: Mapped[bool] = mapped_column(default=False, nullable=False)


class AIConversation(Base):
    """An AI investigation conversation."""

    __tablename__ = "ai_conversations"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    preview: Mapped[str] = mapped_column(String(255), nullable=False)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    context_data: Mapped[str | None] = mapped_column(Text, nullable=True) # JSON serialized


class AIMessage(Base):
    """A single message within an AI conversation."""

    __tablename__ = "ai_messages"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    conversation_id: Mapped[str] = mapped_column(
        ForeignKey("ai_conversations.id"),
        nullable=False,
    )
    role: Mapped[str] = mapped_column(String(20), nullable=False) # user or assistant
    content: Mapped[str] = mapped_column(Text, nullable=False)
    structured_content: Mapped[str | None] = mapped_column(Text, nullable=True) # JSON serialized
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
