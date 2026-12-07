from sqlalchemy.orm import Session
from sqlalchemy import desc, func, or_
import math
from app.database.models import Incident as IncidentRecord, NotificationHistory
from backend.app.schemas.notification import (
    NotificationResponse, 
    NotificationData, 
    NotificationItem, 
    NotificationSummary,
    NotificationPagination,
    NotificationDetailResponse
)

class NotificationService:
    def __init__(self, db: Session):
        self.db = db

    def _map_to_notification(self, nh: NotificationHistory, inc: IncidentRecord) -> NotificationItem:
        from datetime import timezone
        mitre_tech = f"{inc.mitre_technique_id} - {inc.mitre_technique_name}" if inc.mitre_technique_id else "Unknown"
        ts = nh.sent_at or inc.timestamp
        if ts and ts.tzinfo is None:
            ts = ts.replace(tzinfo=timezone.utc)
        ts_str = ts.isoformat() if ts else ""
        return NotificationItem(
            id=f"NOTIF-{nh.id}",
            title=inc.attack_type or "Security Alert",
            description=inc.reasoning or "No description available",
            severity=inc.severity.lower() if inc.severity else "medium",
            category=inc.mitre_tactic or "Security",
            source=inc.detected_by or "Unknown",
            asset=inc.source_ip or "Unknown",
            status=inc.status.capitalize() if inc.status else "Open",
            read=nh.is_read,
            mitreTechnique=mitre_tech,
            timestamp=ts_str,
            recommendedAction=inc.recommendation or "Investigate immediately."
        )

    def get_notifications(self, page: int = 1, page_size: int = 20, search: str = None, severity: str = None, status: str = None) -> NotificationResponse:
        query = self.db.query(NotificationHistory, IncidentRecord).join(IncidentRecord, NotificationHistory.incident_id == IncidentRecord.id)

        if search:
            search_term = f"%{search}%"
            query = query.filter(
                or_(
                    IncidentRecord.attack_type.ilike(search_term),
                    IncidentRecord.reasoning.ilike(search_term),
                    IncidentRecord.source_ip.ilike(search_term),
                    IncidentRecord.mitre_technique_id.ilike(search_term)
                )
            )

        if severity and severity.lower() != 'all':
            query = query.filter(func.lower(IncidentRecord.severity) == severity.lower())
            
        if status and status.lower() != 'all':
            if status.lower() == 'unread':
                query = query.filter(NotificationHistory.is_read == False)
            elif status.lower() == 'read':
                query = query.filter(NotificationHistory.is_read == True)
            else:
                # In case they filter by incident status instead?
                pass
                
        total_items = query.count()
        total_pages = math.ceil(total_items / page_size) if page_size > 0 else 0
        
        offset = (page - 1) * page_size
        results = query.order_by(desc(NotificationHistory.sent_at)).offset(offset).limit(page_size).all()
        
        notifications = [self._map_to_notification(nh, inc) for nh, inc in results]

        # Calculate summary across ALL notifications (unfiltered by search/severity/etc if we want global summary, 
        # or filtered? Usually global summary)
        # Let's do global summary for metrics
        global_query = self.db.query(NotificationHistory, IncidentRecord).join(IncidentRecord, NotificationHistory.incident_id == IncidentRecord.id)
        
        all_results = global_query.all()
        total = len(all_results)
        critical = sum(1 for nh, inc in all_results if inc.severity and inc.severity.lower() == 'critical')
        unread = sum(1 for nh, inc in all_results if not nh.is_read)
        resolved = sum(1 for nh, inc in all_results if inc.status and inc.status.lower() == 'resolved')

        return NotificationResponse(
            success=True,
            data=NotificationData(
                summary=NotificationSummary(
                    total=total,
                    critical=critical,
                    unread=unread,
                    resolved=resolved
                ),
                notifications=notifications,
                pagination=NotificationPagination(
                    page=page,
                    pageSize=page_size,
                    total=total_items,
                    totalPages=total_pages
                )
            )
        )

    def get_notification_details(self, notification_id: str) -> NotificationDetailResponse:
        try:
            nh_id = int(notification_id.replace("NOTIF-", ""))
        except ValueError:
            return None # Or raise 404
            
        result = self.db.query(NotificationHistory, IncidentRecord).join(
            IncidentRecord, NotificationHistory.incident_id == IncidentRecord.id
        ).filter(NotificationHistory.id == nh_id).first()
        
        if not result:
            return None
            
        nh, inc = result
        return NotificationDetailResponse(
            success=True,
            data=self._map_to_notification(nh, inc)
        )

    def mark_as_read(self, notification_ids: list[str]) -> bool:
        nh_ids = []
        for nid in notification_ids:
            try:
                nh_ids.append(int(nid.replace("NOTIF-", "")))
            except ValueError:
                pass
                
        if nh_ids:
            self.db.query(NotificationHistory).filter(NotificationHistory.id.in_(nh_ids)).update({"is_read": True}, synchronize_session=False)
            self.db.commit()
        return True

    def mark_all_as_read(self) -> bool:
        self.db.query(NotificationHistory).update({"is_read": True}, synchronize_session=False)
        self.db.commit()
        return True
