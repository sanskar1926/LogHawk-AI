import logging
import sys
from logging.handlers import RotatingFileHandler

# Ensure logs directory exists
import os
os.makedirs("logs", exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout),
        RotatingFileHandler("logs/loghawk_api.log", maxBytes=10485760, backupCount=5)
    ]
)

logger = logging.getLogger("loghawk")
