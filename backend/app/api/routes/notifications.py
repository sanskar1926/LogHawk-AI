from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel

from backend.app.database.session import get_db
from backend.app.services.notification import NotificationService
from backend.app.schemas.notification import NotificationResponse, NotificationDetailResponse

router = APIRouter()

class MarkReadRequest(BaseModel):
    notificationIds: List[str]

@router.get("", response_model=NotificationResponse)
def get_notifications(
    page: int = Query(1, ge=1),
    pageSize: int = Query(20, ge=1, le=100),
    search: str = None,
    severity: str = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    service = NotificationService(db)
    return service.get_notifications(page=page, page_size=pageSize, search=search, severity=severity, status=status)

@router.patch("/read")
def mark_multiple_as_read(request: MarkReadRequest, db: Session = Depends(get_db)):
    service = NotificationService(db)
    success = service.mark_as_read(request.notificationIds)
    return {"success": success}

@router.patch("/read/all")
def mark_all_as_read(db: Session = Depends(get_db)):
    service = NotificationService(db)
    success = service.mark_all_as_read()
    return {"success": success}

@router.get("/{notification_id}", response_model=NotificationDetailResponse)
def get_notification_details(notification_id: str, db: Session = Depends(get_db)):
    service = NotificationService(db)
    result = service.get_notification_details(notification_id)
    if not result:
        raise HTTPException(status_code=404, detail="Notification not found")
    return result

@router.patch("/{notification_id}/read")
def mark_as_read(notification_id: str, db: Session = Depends(get_db)):
    service = NotificationService(db)
    success = service.mark_as_read([notification_id])
    return {"success": success}
