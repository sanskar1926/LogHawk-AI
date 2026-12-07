import re
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime, timedelta, timezone
from backend.app.services.log_parser import NormalizedEvent

class DetectionResult(BaseModel):
    rule_id: str
    rule_name: str
    severity: str
    category: str
    description: str
    source_ip: str
    mitre_technique_id: str
    mitre_technique_name: str
    mitre_tactic: str
    timestamp: datetime
    raw_log: str
    recommendation: str

class DetectionEngine:
    def __init__(self):
        # Threshold trackers: ip -> [(timestamp, event_type)]
        self._ssh_failures: dict[str, List[datetime]] = {}
        self._endpoint_probes: dict[str, List[datetime]] = {}
        self._ssh_failures_threshold = 5
        self._probe_threshold = 3
        self._time_window = timedelta(minutes=5)

    def _clean_old_events(self, tracker: dict[str, List[datetime]], now: datetime):
        cutoff = now - self._time_window
        for ip in list(tracker.keys()):
            tracker[ip] = [ts for ts in tracker[ip] if ts >= cutoff]
            if not tracker[ip]:
                del tracker[ip]

    def process_event(self, event: NormalizedEvent) -> Optional[DetectionResult]:
        now = event.timestamp or datetime.now(timezone.utc)
        self._clean_old_events(self._ssh_failures, now)
        self._clean_old_events(self._endpoint_probes, now)

        ip = event.source_ip or "Unknown"

        # RULE-001: Repeated SSH failed login
        if event.service == "sshd" and event.event_type == "login_failed":
            if ip not in self._ssh_failures:
                self._ssh_failures[ip] = []
            self._ssh_failures[ip].append(now)
            
            if len(self._ssh_failures[ip]) >= self._ssh_failures_threshold:
                # Trigger brute-force, reset counter to avoid spam
                self._ssh_failures[ip] = []
                return DetectionResult(
                    rule_id="RULE-001",
                    rule_name="Repeated SSH failed login",
                    severity="High",
                    category="Credential Access",
                    description=f"Multiple failed SSH logins detected from {ip} within 5 minutes.",
                    source_ip=ip,
                    mitre_technique_id="T1110",
                    mitre_technique_name="Brute Force",
                    mitre_tactic="Credential Access",
                    timestamp=now,
                    raw_log=event.raw_log,
                    recommendation="Block IP at firewall if unrecognized. Investigate targeted account."
                )

        # RULE-002: Successful login after repeated failures
        if event.service == "sshd" and event.event_type == "login_success":
            # If there are tracked failures (even if below threshold, or just below threshold because it didn't trigger RULE-001 yet)
            # Actually, if we reset it on trigger, they might succeed after 5. Let's just check if there are ANY recent failures.
            if ip in self._ssh_failures and len(self._ssh_failures[ip]) >= 3:
                self._ssh_failures[ip] = []
                return DetectionResult(
                    rule_id="RULE-002",
                    rule_name="Successful login after repeated failures",
                    severity="Critical",
                    category="Initial Access",
                    description=f"Successful SSH login from {ip} following multiple failures.",
                    source_ip=ip,
                    mitre_technique_id="T1078",
                    mitre_technique_name="Valid Accounts",
                    mitre_tactic="Initial Access",
                    timestamp=now,
                    raw_log=event.raw_log,
                    recommendation="Immediately rotate compromised credentials and isolate the host."
                )
            
        # RULE-003: Suspicious PowerShell execution
        if event.command and re.search(r'powershell.*(-enc|-encodedcommand|bypass|hidden)', event.command, re.IGNORECASE):
            return DetectionResult(
                rule_id="RULE-003",
                rule_name="Suspicious PowerShell execution",
                severity="High",
                category="Execution",
                description="PowerShell executed with suspicious flags (e.g., bypass, encoded).",
                source_ip=ip,
                mitre_technique_id="T1059.001",
                mitre_technique_name="PowerShell",
                mitre_tactic="Execution",
                timestamp=now,
                raw_log=event.raw_log,
                recommendation="Investigate the process tree and payloads."
            )

        # RULE-004: SQL injection pattern
        if event.path and re.search(r'(\%27|\'|--|%23|#).*?(UNION|SELECT|INSERT|UPDATE|DROP|OR\s+1=1|OR\s+\'1\'=\'1)', event.path, re.IGNORECASE):
            return DetectionResult(
                rule_id="RULE-004",
                rule_name="SQL injection pattern",
                severity="High",
                category="Initial Access",
                description=f"SQL injection patterns detected in requested path: {event.path}",
                source_ip=ip,
                mitre_technique_id="T1190",
                mitre_technique_name="Exploit Public-Facing Application",
                mitre_tactic="Initial Access",
                timestamp=now,
                raw_log=event.raw_log,
                recommendation="Review application WAF rules and sanitize inputs."
            )

        # RULE-005: Path traversal pattern
        if event.path and re.search(r'(\.\./|\.\.\\|\%2e\%2e\%2f)', event.path, re.IGNORECASE):
            return DetectionResult(
                rule_id="RULE-005",
                rule_name="Path traversal pattern",
                severity="High",
                category="Initial Access",
                description=f"Path traversal characters detected in path: {event.path}",
                source_ip=ip,
                mitre_technique_id="T1190",
                mitre_technique_name="Exploit Public-Facing Application",
                mitre_tactic="Initial Access",
                timestamp=now,
                raw_log=event.raw_log,
                recommendation="Ensure application does not resolve paths directly from user input."
            )

        # RULE-006: Command injection pattern
        if event.command and re.search(r'(;|\|\||&&|`|\$\().*(cat\s+/etc/shadow|wget|curl|nc\s+-e|bash\s+-i)', event.command, re.IGNORECASE):
            return DetectionResult(
                rule_id="RULE-006",
                rule_name="Command injection pattern",
                severity="Critical",
                category="Execution",
                description="Suspicious command chaining indicating potential command injection.",
                source_ip=ip,
                mitre_technique_id="T1059.004",
                mitre_technique_name="Unix Shell",
                mitre_tactic="Execution",
                timestamp=now,
                raw_log=event.raw_log,
                recommendation="Investigate payload and isolate the affected service."
            )

        # RULE-007: Suspicious privilege escalation
        if event.event_type == "privilege_escalation" and event.command and "sudo" in event.command and event.username == "www-data":
            return DetectionResult(
                rule_id="RULE-007",
                rule_name="Suspicious privilege escalation",
                severity="Critical",
                category="Privilege Escalation",
                description="Service account (e.g. www-data) attempted privilege escalation.",
                source_ip=ip,
                mitre_technique_id="T1548.003",
                mitre_technique_name="Sudo and Sudo Caching",
                mitre_tactic="Privilege Escalation",
                timestamp=now,
                raw_log=event.raw_log,
                recommendation="Audit sudoers file and lock down service accounts."
            )

        # RULE-008: Possible lateral movement
        if event.service == "smb" and event.event_type == "share_access" and "ADMIN$" in str(event.path):
            return DetectionResult(
                rule_id="RULE-008",
                rule_name="Possible lateral movement",
                severity="High",
                category="Lateral Movement",
                description="Suspicious SMB access to ADMIN$ share.",
                source_ip=ip,
                mitre_technique_id="T1021.002",
                mitre_technique_name="SMB/Windows Admin Shares",
                mitre_tactic="Lateral Movement",
                timestamp=now,
                raw_log=event.raw_log,
                recommendation="Verify if administrative access was authorized."
            )

        # RULE-009: Suspicious authentication behavior
        # Simple heuristic: external IP (not 192.168.x.x, 10.x.x.x, 127.0.0.1) logging in as admin.
        if event.event_type == "login_success" and event.username in ["admin", "root"]:
            if not re.match(r'^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|127\.0\.0\.1)', ip):
                return DetectionResult(
                    rule_id="RULE-009",
                    rule_name="Suspicious authentication behavior",
                    severity="High",
                    category="Initial Access",
                    description=f"High-privilege account logged in from unexpected external IP {ip}.",
                    source_ip=ip,
                    mitre_technique_id="T1078",
                    mitre_technique_name="Valid Accounts",
                    mitre_tactic="Initial Access",
                    timestamp=now,
                    raw_log=event.raw_log,
                    recommendation="Confirm the authenticity of this remote session."
                )

        # RULE-010: Sensitive endpoint probing
        if event.method in ["GET", "POST"] and event.path:
            sensitive_paths = ["/.env", "/config.yml", "/aws/credentials", "/.git/config"]
            if any(s in event.path for s in sensitive_paths):
                if ip not in self._endpoint_probes:
                    self._endpoint_probes[ip] = []
                self._endpoint_probes[ip].append(now)
                
                if len(self._endpoint_probes[ip]) >= self._probe_threshold:
                    self._endpoint_probes[ip] = []
                    return DetectionResult(
                        rule_id="RULE-010",
                        rule_name="Sensitive endpoint probing",
                        severity="Medium",
                        category="Discovery",
                        description=f"Multiple attempts to access sensitive files from {ip}.",
                        source_ip=ip,
                        mitre_technique_id="T1083",
                        mitre_technique_name="File and Directory Discovery",
                        mitre_tactic="Discovery",
                        timestamp=now,
                        raw_log=event.raw_log,
                        recommendation="Block the scanner IP and ensure sensitive files are not exposed."
                    )
        
        return None
