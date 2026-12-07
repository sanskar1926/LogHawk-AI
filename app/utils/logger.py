"""Centralized logging configuration for LogHawk AI."""

import logging
from pathlib import Path

from app.config.settings import settings

LOGGER_NAME = "loghawk"
LOG_FILE_NAME = "loghawk.log"
LOG_FORMAT = "[%(asctime)s]\n%(levelname)s\n%(name)s\n%(message)s"
LOG_DATE_FORMAT = "%Y-%m-%d %H:%M:%S"

_logger_cache: dict[str, logging.Logger] = {}


def get_logger(name: str) -> logging.Logger:
    """Return a configured LogHawk AI logger for the supplied module name.

    The shared parent logger is initialized once, preventing duplicate console
    and file handlers when multiple application modules request a logger.
    """
    if name in _logger_cache:
        return _logger_cache[name]

    parent_logger = logging.getLogger(LOGGER_NAME)
    _configure_logger(parent_logger)

    module_logger = parent_logger.getChild(name)
    _logger_cache[name] = module_logger
    return module_logger


def _configure_logger(logger: logging.Logger) -> None:
    """Configure the shared logger and its handlers exactly once."""
    if logger.handlers:
        return

    log_directory = Path(settings.LOG_DIRECTORY)
    log_directory.mkdir(parents=True, exist_ok=True)

    log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)
    formatter = logging.Formatter(LOG_FORMAT, datefmt=LOG_DATE_FORMAT)

    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)

    file_handler = logging.FileHandler(
        log_directory / LOG_FILE_NAME,
        encoding="utf-8",
    )
    file_handler.setFormatter(formatter)

    logger.setLevel(log_level)
    logger.addHandler(console_handler)
    logger.addHandler(file_handler)
    logger.propagate = False
