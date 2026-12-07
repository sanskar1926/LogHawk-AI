"""Central constants used by the LogHawk AI configuration system."""

# Incident severity levels.
LOW = "LOW"
MEDIUM = "MEDIUM"
HIGH = "HIGH"
CRITICAL = "CRITICAL"

# Threat score weights per severity level (used by AttackerProfileRepository).
SCORE_LOW = 5
SCORE_MEDIUM = 15
SCORE_HIGH = 30
SCORE_CRITICAL = 50

# Incident status values.
ACTIVE = "ACTIVE"
RESOLVED = "RESOLVED"
FALSE_POSITIVE = "FALSE_POSITIVE"

# Detection source identifiers.
REGEX = "REGEX"
AI = "AI"
HYBRID = "HYBRID"

# Application defaults.
DEFAULT_CONFIDENCE = 50
MAX_HISTORY = 100

# Settings defaults.
DEFAULT_APP_NAME = "LogHawk AI"
DEFAULT_APP_VERSION = "2.0.0"
DEFAULT_DEBUG = True
DEFAULT_LOG_LEVEL = "INFO"
DEFAULT_DATABASE_PATH = "database/loghawk.db"
DEFAULT_LOG_DIRECTORY = "logs"
DEFAULT_MODEL_NAME = "qwen2.5:7b"
DEFAULT_OLLAMA_HOST = "http://localhost:11434"
DEFAULT_EMAIL_ENABLED = False
DEFAULT_TELEGRAM_ENABLED = False
DEFAULT_DESKTOP_NOTIFICATIONS = True
