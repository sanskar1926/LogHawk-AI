from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
import json

class NormalizedEvent(BaseModel):
    timestamp: Optional[datetime] = None
    hostname: Optional[str] = "Unknown"
    source_ip: Optional[str] = "Unknown"
    destination_ip: Optional[str] = "Unknown"
    username: Optional[str] = "Unknown"
    service: Optional[str] = "Unknown"
    event_type: Optional[str] = "Unknown"
    method: Optional[str] = None
    path: Optional[str] = None
    command: Optional[str] = None
    raw_log: str

class LogParser:
    def parse_line(self, line: str) -> Optional[NormalizedEvent]:
        line = line.strip()
        if not line:
            return None
            
        try:
            data = json.loads(line)
            
            # Simple timestamp parsing
            ts_str = data.get("timestamp")
            ts = None
            if ts_str:
                try:
                    ts = datetime.fromisoformat(ts_str.replace('Z', '+00:00'))
                except ValueError:
                    pass
            if not ts:
                ts = datetime.now(timezone.utc)
                
            return NormalizedEvent(
                timestamp=ts,
                hostname=data.get("host", "Unknown"),
                source_ip=data.get("src_ip", "Unknown"),
                destination_ip=data.get("dst_ip", "Unknown"),
                username=data.get("user", "Unknown"),
                service=data.get("service", "Unknown"),
                event_type=data.get("event_type", "Unknown"),
                method=data.get("method"),
                path=data.get("path"),
                command=data.get("command"),
                raw_log=line
            )
        except json.JSONDecodeError:
            # Handle malformed logs safely
            return NormalizedEvent(
                timestamp=datetime.now(timezone.utc),
                event_type="Unrecognized",
                raw_log=line
            )
