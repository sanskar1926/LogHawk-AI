from backend.app.database.session import SessionLocal
from backend.app.services.notification import NotificationService
import json

db = SessionLocal()
try:
    service = NotificationService(db)
    
    print("Testing get_notifications...")
    result = service.get_notifications(page=1, page_size=2)
    print(result.model_dump_json(indent=2))
    
    if result.data.notifications:
        first_id = result.data.notifications[0].id
        print(f"Testing detail for {first_id}...")
        detail = service.get_notification_details(first_id)
        if detail:
            print(detail.model_dump_json(indent=2))
        else:
            print("Detail not found.")
            
        print("Testing mark as read...")
        service.mark_as_read([first_id])
        
        detail_after = service.get_notification_details(first_id)
        if detail_after:
            print(f"Is read after: {detail_after.data.read}")
            
    print("Testing mark all as read...")
    service.mark_all_as_read()
    
    result2 = service.get_notifications(page=1, page_size=2)
    print(f"Unread count after mark all: {result2.data.summary.unread}")
    
finally:
    db.close()
