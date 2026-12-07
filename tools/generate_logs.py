import json
import os
import random
import sys
import time
from datetime import datetime, timezone

def get_target_log_files():
    data_dir = os.environ.get("LOGHAWK_DATA_DIR")
    if data_dir:
        return [os.path.join(os.path.abspath(data_dir), "data", "logs", "server.log")]

    if getattr(sys, "frozen", False):
        appdata = os.environ.get("APPDATA", os.path.expanduser("~"))
        return [os.path.join(appdata, "LogHawk AI", "data", "logs", "server.log")]

    dev_file = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "logs", "server.log"))
    return [dev_file]

def write_log(event):
    event["timestamp"] = datetime.now(timezone.utc).isoformat()
    if "host" not in event:
        event["host"] = "server01"
    
    line = json.dumps(event) + "\n"
    for log_path in get_target_log_files():
        try:
            os.makedirs(os.path.dirname(log_path), exist_ok=True)
            with open(log_path, "a", encoding="utf-8") as f:
                f.write(line)
        except Exception:
            pass

def generate_normal():
    print("Generating normal logs...")
    # Normal SSH login
    write_log({"service": "sshd", "event_type": "login_success", "user": "admin", "src_ip": "192.168.1.100"})
    time.sleep(0.1)
    
    # Normal HTTP requests
    write_log({"service": "nginx", "event_type": "http_request", "method": "GET", "path": "/api/health", "src_ip": "192.168.1.50"})
    time.sleep(0.1)
    write_log({"service": "nginx", "event_type": "http_request", "method": "GET", "path": "/dashboard", "src_ip": "192.168.1.100"})
    time.sleep(0.1)

def generate_attacks():
    print("Generating attack logs...")
    
    # Attack 1: Repeated SSH failed login (brute force) -> Rule 001
    for _ in range(6):
        write_log({"service": "sshd", "event_type": "login_failed", "user": "root", "src_ip": "10.0.0.45"})
        time.sleep(0.1)
        
    # Attack 2: Successful login after failures -> Rule 002
    for _ in range(4):
        write_log({"service": "sshd", "event_type": "login_failed", "user": "root", "src_ip": "10.0.0.46"})
        time.sleep(0.1)
    write_log({"service": "sshd", "event_type": "login_success", "user": "root", "src_ip": "10.0.0.46"})
    time.sleep(0.1)

    # Attack 3: Suspicious PowerShell -> Rule 003
    write_log({"service": "windows_events", "event_type": "process_creation", "command": "powershell.exe -ExecutionPolicy Bypass -encodedCommand JABz..."})
    time.sleep(0.1)
    
    # Attack 4: SQL Injection -> Rule 004
    write_log({"service": "nginx", "event_type": "http_request", "method": "GET", "path": "/api/users?id=1' OR '1'='1", "src_ip": "192.168.1.55"})
    time.sleep(0.1)
    
    # Attack 5: Path traversal -> Rule 005
    write_log({"service": "nginx", "event_type": "http_request", "method": "GET", "path": "/api/download?file=../../../../etc/passwd", "src_ip": "192.168.1.55"})
    time.sleep(0.1)

    # Attack 6: Command injection -> Rule 006
    write_log({"service": "nginx", "event_type": "http_request", "method": "POST", "path": "/api/ping", "command": "127.0.0.1; cat /etc/shadow", "src_ip": "192.168.1.55"})
    time.sleep(0.1)
    
    # Attack 7: Privilege Escalation (e.g. sudo usage without auth or suspicious useradd) -> Rule 007
    write_log({"service": "auth", "event_type": "privilege_escalation", "command": "sudo su -", "user": "www-data", "src_ip": "127.0.0.1"})
    time.sleep(0.1)
    
    # Attack 8: Lateral Movement -> Rule 008
    write_log({"service": "smb", "event_type": "share_access", "path": "\\\\ADMIN$\\system32", "user": "guest", "src_ip": "10.0.0.45"})
    time.sleep(0.1)
    
    # Attack 9: Suspicious Authentication -> Rule 009
    write_log({"service": "sshd", "event_type": "login_success", "user": "admin", "src_ip": "185.15.20.10"}) # external IP logging in as admin out of hours (rule can match the IP or just pattern)
    time.sleep(0.1)
    
    # Attack 10: Sensitive endpoint probing -> Rule 010
    endpoints = ["/.env", "/config.yml", "/aws/credentials", "/.git/config"]
    for ep in endpoints:
        write_log({"service": "nginx", "event_type": "http_request", "method": "GET", "path": ep, "src_ip": "192.168.1.80"})
        time.sleep(0.1)

def trigger_simulation():
    """Trigger simulation either via active backend or direct log write."""
    import urllib.request
    try:
        req = urllib.request.Request(
            "http://127.0.0.1:8000/api/v1/live-monitoring/simulate-attack",
            data=b"{}",
            headers={"Content-Type": "application/json"}
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.status == 200:
                print("  [+] Instant attack wave processed directly by running LogHawk AI server.")
                return True
    except Exception:
        pass

    # Direct fallback if backend is offline or unreachable
    generate_normal()
    generate_attacks()
    return False

if __name__ == "__main__":
    import sys
    is_continuous = "--continuous" in sys.argv or "-c" in sys.argv
    
    print("=" * 60)
    print("  LogHawk AI - Attack Simulation Engine")
    print("=" * 60)
    print("Targets:")
    for p in get_target_log_files():
        print(f"  -> {p}")
    print("=" * 60)

    if is_continuous:
        print("[*] Continuous Attack Stream Active. Injecting attacks every 4s...")
        print("[*] Press Ctrl+C to stop simulation.\n")
        wave = 1
        try:
            while True:
                print(f"[Wave {wave}] Injecting simulated attack scenario at {datetime.now().strftime('%H:%M:%S')}...")
                trigger_simulation()
                wave += 1
                time.sleep(4)
        except KeyboardInterrupt:
            print("\nSimulation stopped by user.")
    else:
        trigger_simulation()
        print("\n[+] Single attack wave successfully injected (10 attacks).")
        print("[+] Check LogHawk AI Live Events or Dashboard.")
