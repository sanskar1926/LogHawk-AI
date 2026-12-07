from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid
import json

from backend.app.database.session import get_db
from app.database.repository import AIConversationRepository, IncidentRepository
from backend.app.schemas.ai import (
    AIStatusResponse,
    ConversationData,
    CreateConversationRequest,
    SendMessageRequest,
    ConversationMessage,
    AnalyzeIncidentRequest,
    SecurityContext
)
from backend.app.services.ai_service import AIService

router = APIRouter()
ai_service = AIService()

@router.get("/status")
def get_ai_status():
    """Check AI enabled status, connectivity, and model availability."""
    status = ai_service.get_status()
    return {"success": True, "data": status}

@router.get("/conversations")
def list_conversations(db: Session = Depends(get_db)):
    repo = AIConversationRepository(db)
    convs = repo.list_conversations()
    data = []
    for c in convs:
        ctx = None
        if c.context_data:
            try:
                ctx_dict = json.loads(c.context_data)
                ctx = SecurityContext(**ctx_dict)
            except Exception:
                pass
        
        data.append(
            ConversationData(
                id=c.id,
                title=c.title,
                preview=c.preview,
                timestamp=c.timestamp.isoformat(),
                context=ctx,
                messages=[]
            )
        )
    return {"success": True, "data": data}

@router.post("/conversations")
def create_conversation(req: CreateConversationRequest, db: Session = Depends(get_db)):
    repo = AIConversationRepository(db)
    conv_id = f"conv-{uuid.uuid4().hex[:8]}"
    ctx_str = req.context.model_dump_json() if req.context else None
    
    conv = repo.create_conversation(
        conversation_id=conv_id,
        title=req.title,
        preview="New conversation...",
        context_data=ctx_str
    )
    
    return {"success": True, "data": ConversationData(
        id=conv.id,
        title=conv.title,
        preview=conv.preview,
        timestamp=conv.timestamp.isoformat(),
        context=req.context,
        messages=[]
    )}

@router.get("/conversations/{conversation_id}")
def get_conversation(conversation_id: str, db: Session = Depends(get_db)):
    repo = AIConversationRepository(db)
    c = repo.get_conversation(conversation_id)
    if not c:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    msgs = repo.get_messages(conversation_id)
    
    ctx = None
    if c.context_data:
        try:
            ctx_dict = json.loads(c.context_data)
            ctx = SecurityContext(**ctx_dict)
        except Exception:
            pass
            
    messages = []
    for m in msgs:
        struct_data = None
        if m.structured_content:
            try:
                struct_data = json.loads(m.structured_content)
            except Exception:
                pass
        
        messages.append(ConversationMessage(
            id=m.id,
            role=m.role,
            content=m.content,
            structuredContent=struct_data,
            timestamp=m.timestamp.isoformat()
        ))
        
    return {"success": True, "data": ConversationData(
        id=c.id,
        title=c.title,
        preview=c.preview,
        timestamp=c.timestamp.isoformat(),
        context=ctx,
        messages=messages
    )}

@router.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: str, db: Session = Depends(get_db)):
    repo = AIConversationRepository(db)
    deleted = repo.delete_conversation(conversation_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"success": True, "data": True}

@router.post("/conversations/{conversation_id}/messages")
def send_message(conversation_id: str, req: SendMessageRequest, db: Session = Depends(get_db)):
    repo = AIConversationRepository(db)
    c = repo.get_conversation(conversation_id)
    if not c:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    # Store user message
    user_msg_id = f"msg-{uuid.uuid4().hex[:8]}"
    repo.add_message(
        message_id=user_msg_id,
        conversation_id=conversation_id,
        role="user",
        content=req.content
    )
    
    # Update preview
    repo.update_conversation_preview(conversation_id, req.content[:50] + "...")
    
    # Check AI availability
    status = ai_service.get_status()
    if not status["enabled"] or not status["reachable"]:
        raise HTTPException(status_code=503, detail="Local AI unavailable. Start Ollama and ensure the configured Qwen model is installed.")
        
    # Load context if available
    incident = None
    if c.context_data:
        try:
            ctx_dict = json.loads(c.context_data)
            incident_str_id = ctx_dict.get("incidentId")
            if incident_str_id:
                # the UI might pass INC-2026-9041, let's extract the number
                if "INC-" in incident_str_id:
                    inc_id = int(incident_str_id.split("-")[-1])
                    inc_repo = IncidentRepository(db)
                    incident = inc_repo.get_incident(inc_id)
        except Exception:
            pass

    # Call AI
    try:
        analysis = ai_service.generate_analysis(req.content, incident)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    # Store assistant message
    asst_msg_id = f"msg-{uuid.uuid4().hex[:8]}"
    ai_msg = repo.add_message(
        message_id=asst_msg_id,
        conversation_id=conversation_id,
        role="assistant",
        content="",
        structured_content=analysis.model_dump_json(by_alias=True)
    )
    
    return {"success": True, "data": ConversationMessage(
        id=ai_msg.id,
        role=ai_msg.role,
        content=ai_msg.content,
        structuredContent=analysis,
        timestamp=ai_msg.timestamp.isoformat()
    )}

@router.post("/incidents/{incident_id}/analyze")
def analyze_incident(incident_id: int, db: Session = Depends(get_db)):
    """Helper endpoint to trigger an analysis for a specific incident without a chat thread."""
    inc_repo = IncidentRepository(db)
    incident = inc_repo.get_incident(incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
        
    status = ai_service.get_status()
    if not status["enabled"] or not status["reachable"]:
        raise HTTPException(status_code=503, detail="Local AI unavailable.")
        
    try:
        analysis = ai_service.generate_analysis("Analyze this incident and provide a full breakdown.", incident)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    return {"success": True, "data": ConversationMessage(
        id=f"msg-{uuid.uuid4().hex[:8]}",
        role="assistant",
        content="",
        structuredContent=analysis,
        timestamp=incident.timestamp.isoformat()
    )}
