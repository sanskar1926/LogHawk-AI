"""Telegram notification provider."""

import urllib.parse
import urllib.request

from app.config.settings import settings
from app.incidents.models import Incident
from app.utils.logger import get_logger

logger = get_logger(__name__)


class TelegramNotificationProvider:
    """Delivers alerts via a Telegram Bot API."""

    @property
    def name(self) -> str:
        return "TELEGRAM"

    def is_enabled(self) -> bool:
        return settings.TELEGRAM_ENABLED and bool(
            settings.TELEGRAM_BOT_TOKEN and settings.TELEGRAM_CHAT_ID
        )

    def send(self, incident: Incident) -> None:
        """Send a message to the configured Telegram chat."""
        token = settings.TELEGRAM_BOT_TOKEN
        chat_id = settings.TELEGRAM_CHAT_ID
        if not token or not chat_id:
            raise ValueError("Telegram credentials are not fully configured.")

        text = (
            f"🚨 *LogHawk AI Alert: {incident.severity}*\n"
            f"IP: `{incident.source_ip}`\n"
            f"Attack: {incident.attack_type}\n"
            f"Confidence: {incident.confidence}%\n\n"
            f"{incident.reason}"
        )

        url = f"https://api.telegram.org/bot{token}/sendMessage"
        data = urllib.parse.urlencode({
            "chat_id": chat_id,
            "text": text,
            "parse_mode": "Markdown",
        }).encode("utf-8")

        req = urllib.request.Request(url, data=data, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=5) as response:
                if response.status != 200:
                    raise RuntimeError(f"Telegram API returned {response.status}")
        except Exception as e:
            raise RuntimeError(f"Failed to send Telegram notification: {e}") from e
