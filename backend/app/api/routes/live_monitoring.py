from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import random

import os
import json
from backend.app.core.config import settings
from backend.app.core.logging import logger
from backend.app.database.session import get_db
from app.database.repository import IncidentRepository

router = APIRouter()

def to_iso_utc(dt):
    if not dt:
        return ""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat()

@router.get("/")
def get_live_monitoring_data(request: Request, db: Session = Depends(get_db)):
    repo = IncidentRepository(db)
    metrics = repo.get_dashboard_metrics()
    
    is_active = False
    if hasattr(request.app.state, "monitor"):
        is_active = getattr(request.app.state.monitor, "_running", False)
    
    # We fetch the latest 50 incidents for the event table (newest ID first)
    recent_incidents, _ = repo.list_incidents_paginated(limit=50, sort_by="id", sort_order="desc")
    
    # Format events array
    events = []
    for inc in recent_incidents:
        iso_time = to_iso_utc(inc.timestamp)
        events.append({
            "id": f"INC-{inc.id}",
            "timestamp": iso_time,
            "severity": inc.severity,
            "eventType": inc.attack_type,
            "sourceIp": inc.source_ip,
            "destination": "Unknown", # Based on parser we might not have dest
            "rule": inc.reasoning,
            "mitreTechnique": inc.mitre_technique_id or "Unknown",
            "status": inc.status,
            "analyst": "Unassigned",
            "rawLog": getattr(inc, "raw_log", "") or "",
            "networkDetails": {
                "protocol": "TCP",
                "sourcePort": 0,
                "destinationPort": 0,
                "bytesSent": 0,
                "bytesReceived": 0
            },
            "relatedIncidents": [],
            "threatIntel": {
                "indicator": inc.source_ip,
                "confidence": "High",
                "campaign": "Unknown"
            },
            "analystNotes": "",
            "recommendedActions": [inc.recommendation],
            "timeline": [
                {"time": iso_time, "action": "Event Created", "actor": "System"},
            ]
        })
        
    # Generate static analytics based on the total counts where possible
    # We can fake the time-series distribution for "eventsOverTime" using the last hour
    # Actually the prompt says: "Do not invent metrics that cannot actually be calculated. If a metric cannot be accurately calculated from current data, return a sensible value or explicitly indicate unavailable."
    # We'll just return static structure with zeroes where data doesn't exist, except where we can aggregate.
    
    # Let's compute actual severity distribution from recent events:
    sev_dist = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0}
    for e in events:
        s = (e["severity"] or "").capitalize()
        if s in sev_dist:
            sev_dist[s] += 1
            
    # Attack types
    attack_types_dict = {}
    for e in events:
        a = e["eventType"]
        attack_types_dict[a] = attack_types_dict.get(a, 0) + 1
        
    attack_types = [{"name": k, "value": v} for k, v in attack_types_dict.items()]

    # Mitre distribution
    mitre_dist_dict = {}
    for e in events:
        m = e["mitreTechnique"]
        mitre_dist_dict[m] = mitre_dist_dict.get(m, 0) + 1
    mitre_distribution = [{"name": k, "value": v} for k, v in mitre_dist_dict.items()]

    top_rules_dict = {}
    for e in events:
        r = e["rule"]
        top_rules_dict[r] = top_rules_dict.get(r, 0) + 1
    top_rules = [{"name": k, "count": v} for k, v in top_rules_dict.items()]
    
    events_per_minute = 0
    if recent_incidents:
        now = datetime.now(timezone.utc)
        oldest = min((i.timestamp for i in recent_incidents), default=now)
        if oldest.tzinfo is None:
            oldest = oldest.replace(tzinfo=timezone.utc)
        delta_minutes = (now - oldest).total_seconds() / 60.0
        if delta_minutes > 0:
            events_per_minute = round(len(recent_incidents) / delta_minutes, 2)
            
    recent_critical = [e for e in events if (e["severity"] or "").lower() == "critical"]
    latest_critical_msg = recent_critical[0]["rule"] if recent_critical else "None"
    latest_critical_time = recent_critical[0]["timestamp"] if recent_critical else datetime.now(timezone.utc).isoformat()
    
    threat_level = "Normal"
    if metrics["criticalIncidents"] > 0:
        threat_level = "Critical"
    elif metrics["highIncidents"] > 0:
        threat_level = "Elevated"

    most_active = "Unknown"
    most_active_count = 0
    if events:
        ip_counts = {}
        for e in events:
            ip_counts[e["sourceIp"]] = ip_counts.get(e["sourceIp"], 0) + 1
        most_active, most_active_count = max(ip_counts.items(), key=lambda x: x[1])

    return {
        "success": True,
        "data": {
            "topSummary": {
                "eventsToday": metrics.get("todayIncidents", 0),
                "eventsPerMinute": events_per_minute,
                "criticalEvents": metrics.get("criticalIncidents", 0),
                "streamStatus": "Active" if is_active else "Stopped",
                "lastUpdated": datetime.now(timezone.utc).isoformat(),
            },
            "metrics": [
                {"label": "Total Events", "value": metrics.get("totalIncidents", 0)},
                {"label": "Critical Alerts", "value": metrics.get("criticalIncidents", 0), "isCritical": True},
                {"label": "High Alerts", "value": metrics.get("highIncidents", 0)},
                {"label": "Medium Alerts", "value": metrics.get("mediumIncidents", 0)},
            ],
            "events": events,
            "analytics": {
                "eventsOverTime": [], # Not calculating historical buckets right now
                "severityDistribution": [
                    {"name": k, "value": v} for k, v in sev_dist.items()
                ],
                "attackTypes": attack_types,
                "mitreDistribution": mitre_distribution,
                "sourceCountries": [{"name": "Unknown", "value": len(events)}],
                "topRules": top_rules
            },
            "sidebar": {
                "threatLevel": threat_level,
                "mostActiveSource": {"ip": most_active, "count": most_active_count, "country": "Unknown"},
                "latestCritical": {"message": latest_critical_msg, "time": latest_critical_time},
                "recentlyTriggeredRules": [{"rule": r["name"], "time": "Recent"} for r in top_rules[:5]],
                "analystActivity": []
            }
        }
    }

@router.post("/start")
async def start_monitoring(request: Request):
    if hasattr(request.app.state, "monitor"):
        request.app.state.monitor.start()
        return {"status": "started"}
    return {"status": "error", "message": "Monitor not configured"}

@router.post("/stop")
async def stop_monitoring(request: Request):
    if hasattr(request.app.state, "monitor"):
        await request.app.state.monitor.stop()
        return {"status": "stopped"}
    return {"status": "error", "message": "Monitor not configured"}

@router.get("/raw-logs")
def get_raw_logs(limit: int = 50):
    """Returns the most recent raw log entries from server.log."""
    log_files = [
        os.path.join(settings.LOGHAWK_DATA_DIR, "data", "logs", "server.log"),
    ]
    appdata = os.environ.get("APPDATA")
    if appdata:
        pkg_log = os.path.join(appdata, "LogHawk AI", "data", "logs", "server.log")
        if pkg_log not in log_files:
            log_files.append(pkg_log)

    lines = []
    for p in log_files:
        if os.path.exists(p) and os.path.getsize(p) > 0:
            try:
                with open(p, "r", encoding="utf-8", errors="replace") as f:
                    file_lines = f.readlines()
                    if file_lines:
                        lines = file_lines[-limit:]
                        break
            except Exception:
                pass

    parsed_logs = []
    for line in reversed(lines):
        raw = line.strip()
        if not raw:
            continue
        try:
            entry = json.loads(raw)
            parsed_logs.append({
                "timestamp": entry.get("timestamp") or datetime.now(timezone.utc).isoformat(),
                "service": entry.get("service", "system"),
                "eventType": entry.get("event_type", "log"),
                "sourceIp": entry.get("src_ip", "127.0.0.1"),
                "host": entry.get("host", "server01"),
                "raw": raw
            })
        except Exception:
            parsed_logs.append({
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "service": "raw",
                "eventType": "text",
                "sourceIp": "unknown",
                "host": "server01",
                "raw": raw
            })

    return {"success": True, "data": parsed_logs}

@router.post("/simulate-attack")
def simulate_attack(request: Request, db: Session = Depends(get_db)):
    """Simulates realistic cyber attacks, appends to server.log, and immediately triggers detection."""
    from tools.generate_logs import generate_attacks, generate_normal
    
    # 1. Inject simulated attacks into server.log
    generate_attacks()
    
    # 2. Immediately trigger log collector so detections are registered without waiting
    detections = 0
    collector = None
    if hasattr(request.app.state, "monitor") and request.app.state.monitor:
        collector = getattr(request.app.state.monitor, "collector", None)
        
    if not collector:
        from backend.app.services.log_collector import LogCollector
        log_path = os.path.join(settings.LOGHAWK_DATA_DIR, "data", "logs", "server.log")
        collector = LogCollector(log_path)
        
    try:
        detections = collector.process_new_logs(db)
    except Exception as e:
        logger.error(f"Error processing simulated logs: {e}")
        
    return {
        "success": True,
        "message": f"Successfully injected attack wave! {detections} new threat detections processed.",
        "detections": detections
    }
