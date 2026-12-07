import os
import sys
from pydantic_settings import BaseSettings, SettingsConfigDict

# Determine base data directory
if getattr(sys, 'frozen', False):
    # Packaged mode
    appdata = os.environ.get('APPDATA', os.path.expanduser("~"))
    DATA_DIR = os.path.join(appdata, "LogHawk AI")
else:
    # Development mode
    DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..")

# Ensure DATA_DIR and subdirectories exist in both dev and packaged modes
data_logs_dir = os.path.join(DATA_DIR, "data", "logs")
db_dir = os.path.join(DATA_DIR, "database")
os.makedirs(db_dir, exist_ok=True)
os.makedirs(data_logs_dir, exist_ok=True)

# Ensure server.log exists so the log monitor can attach immediately
server_log_path = os.path.join(data_logs_dir, "server.log")
if not os.path.exists(server_log_path):
    with open(server_log_path, "w") as f:
        pass

# Safely initialize the demo dataset on first run in packaged mode
if getattr(sys, 'frozen', False):
    import shutil
    target_db = os.path.join(db_dir, "loghawk.db")
    bundled_db = os.path.join(sys._MEIPASS, "database", "loghawk.db")
    if not os.path.exists(target_db) or os.path.getsize(target_db) == 0:
        if os.path.exists(bundled_db):
            shutil.copy2(bundled_db, target_db)

class Settings(BaseSettings):
    PROJECT_NAME: str = "LogHawk AI"
    VERSION: str = "1.0 Alpha"
    API_V1_STR: str = "/api/v1"
    BACKEND_CORS_ORIGINS: list[str] = ["*"]
    
    # Path logic
    LOGHAWK_DATA_DIR: str = DATA_DIR
    DATABASE_URL: str = f"sqlite:///{os.path.join(DATA_DIR, 'database', 'loghawk.db').replace('\\', '/')}"
    
    # AI Configuration
    OLLAMA_BASE_URL: str = "http://127.0.0.1:11434"
    OLLAMA_MODEL: str = "qwen2.5:7b"
    AI_ENABLED: bool = True
    
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")

settings = Settings()
