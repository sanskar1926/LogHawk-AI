from sqlalchemy.orm import Session
from fastapi import HTTPException
from datetime import timezone
from app.database.repository import IncidentRepository
from backend.app.schemas.incidents import IncidentSchema, IncidentListResponse, Pagination, IncidentDetailResponse, IncidentTimelineEvent, NetworkInfo
from typing import Optional
import math
import sqlalchemy.exc

class IncidentService:
    def __init__(self, db_session: Session):
        self.db_session = db_session
        self.repository = IncidentRepository(db_session)

    def _map_to_schema(self, record) -> IncidentSchema:
        """Map a database IncidentRecord to the API IncidentSchema."""
        # Convert timestamp to ISO string with UTC timezone for the API
        ts = record.timestamp
        if ts and ts.tzinfo is None:
            ts = ts.replace(tzinfo=timezone.utc)
        time_str = ts.isoformat() if ts else ""
        
        # Populate missing frontend fields with defaults since we are not storing them
        return IncidentSchema(
            id=str(record.id),
            severity=record.severity.lower() if record.severity else "informational",
            attackType=record.attack_type or "Unknown",
            rule=record.detected_by or "Unknown Rule",
            sourceIp=record.source_ip or "Unknown",
            destination="Unknown", # Not in DB
            mitre=f"{record.mitre_technique_id or 'Unknown'} - {record.mitre_technique_name or 'Unknown'}",
            mitreTactic=record.mitre_tactic or "Unknown",
            country="Unknown", # Not in DB
            time=time_str,
            analyst="Unassigned", # Not in DB
            status=record.status.lower() if record.status else "open",
            hostname="Unknown", # Not in DB
            description=record.reasoning or "No description provided.",
            rawLog=getattr(record, "raw_log", "") or "",
            timeline=[
                IncidentTimelineEvent(
                    id=f"{record.id}-1",
                    time=time_str,
                    action="Incident Created",
                    actor="System",
                    description=record.reasoning
                )
            ],
            networkInfo=NetworkInfo(
                protocol="Unknown",
                sourcePort=0,
                destinationPort=0,
                bytesSent=0,
                bytesReceived=0
            ),
            affectedAssets=[]
        )

    def list_incidents(
        self,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None,
        severity: Optional[str] = None,
        status: Optional[str] = None,
        attack_type: Optional[str] = None,
        sort_by: str = "timestamp",
        sort_order: str = "desc"
    ) -> IncidentListResponse:
        skip = (page - 1) * page_size
        
        try:
            records, total = self.repository.list_incidents_paginated(
                skip=skip,
                limit=page_size,
                search=search,
                severity=severity,
                status=status,
                attack_type=attack_type,
                sort_by=sort_by,
                sort_order=sort_order
            )
        except sqlalchemy.exc.OperationalError:
            raise HTTPException(status_code=503, detail="Database unavailable")
            
        data = [self._map_to_schema(r) for r in records]
        
        total_pages = math.ceil(total / page_size) if page_size > 0 else 0
        
        return IncidentListResponse(
            data=data,
            pagination=Pagination(
                page=page,
                limit=page_size,
                total=total,
                totalPages=total_pages
            )
        )

    def get_incident(self, incident_id: int) -> IncidentDetailResponse:
        try:
            record = self.repository.get_incident(incident_id)
        except sqlalchemy.exc.OperationalError:
            raise HTTPException(status_code=503, detail="Database unavailable")
            
        if not record:
            raise HTTPException(status_code=404, detail="Incident not found")
            
        schema = self._map_to_schema(record)
        return IncidentDetailResponse(data=schema)
