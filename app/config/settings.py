"""Application settings loaded from environment variables and a .env file."""

from pydantic_settings import BaseSettings, SettingsConfigDict

from app.config.constants import (
    DEFAULT_APP_NAME,
    DEFAULT_APP_VERSION,
    DEFAULT_DATABASE_PATH,
    DEFAULT_DEBUG,
    DEFAULT_DESKTOP_NOTIFICATIONS,
    DEFAULT_EMAIL_ENABLED,
    DEFAULT_LOG_DIRECTORY,
    DEFAULT_LOG_LEVEL,
    DEFAULT_MODEL_NAME,
    DEFAULT_OLLAMA_HOST,
    DEFAULT_TELEGRAM_ENABLED,
)


class Settings(BaseSettings):
    """Centralized, environment-configurable settings for LogHawk AI."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = DEFAULT_APP_NAME
    APP_VERSION: str = DEFAULT_APP_VERSION
    DEBUG: bool = DEFAULT_DEBUG
    LOG_LEVEL: str = DEFAULT_LOG_LEVEL
    DATABASE_PATH: str = DEFAULT_DATABASE_PATH
    LOG_DIRECTORY: str = DEFAULT_LOG_DIRECTORY
    LOG_FORMAT: str = "auto"
    MODEL_NAME: str = DEFAULT_MODEL_NAME
    OLLAMA_HOST: str = DEFAULT_OLLAMA_HOST
    EMAIL_ENABLED: bool = DEFAULT_EMAIL_ENABLED
    TELEGRAM_ENABLED: bool = DEFAULT_TELEGRAM_ENABLED
    DESKTOP_NOTIFICATIONS: bool = DEFAULT_DESKTOP_NOTIFICATIONS

    TELEGRAM_BOT_TOKEN: str | None = None
    TELEGRAM_CHAT_ID: str | None = None
    SMTP_HOST: str | None = None
    SMTP_PORT: int | None = None
    SMTP_USER: str | None = None
    SMTP_PASSWORD: str | None = None


settings = Settings()
