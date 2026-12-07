from pydantic import BaseModel
from typing import List, Optional

class NotificationItem(BaseModel):
    id: str
    title: str
    description: str
    severity: str
    category: str
    source: str
    asset: str
    status: str
    read: bool
    mitreTechnique: Optional[str] = None
    timestamp: str
    recommendedAction: str

class NotificationSummary(BaseModel):
    total: int
    critical: int
    unread: int
    resolved: int

class NotificationPagination(BaseModel):
    page: int
    pageSize: int
    total: int
    totalPages: int

class NotificationData(BaseModel):
    summary: NotificationSummary
    notifications: List[NotificationItem]
    pagination: NotificationPagination

class NotificationResponse(BaseModel):
    success: bool
    data: NotificationData

class NotificationDetailResponse(BaseModel):
    success: bool
    data: NotificationItem
