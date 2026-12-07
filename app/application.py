"""Application bootstrap for LogHawk AI."""

from typing import Any

from sqlalchemy.orm import Session

from app.config.settings import Settings, settings
from app.database.database import SessionLocal, create_database, engine
from app.database.repository import IncidentRepository
from app.detectors.regex_detector import RegexDetector
from app.incidents.models import Incident
from app.incidents.pipeline import LogParser, ProcessingPipeline


class LogHawkApplication:
    """Compose and initialize the LogHawk AI backend dependencies."""

    def __init__(self) -> None:
        """Prepare application dependency attributes for initialization."""
        self.settings: Settings = settings
        self.engine = engine
        self.session: Session | None = None
        self.repository: IncidentRepository | None = None
        self.parser: LogParser | None = None
        self.detector: RegexDetector | None = None
        self.notifier: Any | None = None
        self.pipeline: ProcessingPipeline | None = None

    def initialize(self) -> None:
        """Create database tables and instantiate all backend dependencies."""
        create_database()
        self.session = SessionLocal()
        self.repository = IncidentRepository(self.session)
        
        from app.parser.parser_factory import ParserFactory
        self.parser = ParserFactory.get_parser(self.settings.LOG_FORMAT)
        self.detector = RegexDetector()

        from app.database.repository import NotificationHistoryRepository
        from app.notifications.base import NotificationProvider
        from app.notifications.desktop import DesktopNotificationProvider
        from app.notifications.dispatcher import NotificationDispatcher
        from app.notifications.email import EmailNotificationProvider
        from app.notifications.telegram import TelegramNotificationProvider

        history_repo = NotificationHistoryRepository(self.session)
        providers: list[NotificationProvider] = [
            DesktopNotificationProvider(),
            TelegramNotificationProvider(),
            EmailNotificationProvider(),
        ]
        self.notifier = NotificationDispatcher(providers, history_repo)

        self.pipeline = ProcessingPipeline(
            parser=self.parser,
            detector=self.detector,
            repository=self.repository,
            notifier=self.notifier,
        )

    def run_demo(self) -> list[Incident]:
        """Process one safe and one malicious Apache log line for verification."""
        if self.pipeline is None:
            raise RuntimeError("Application must be initialized before running the demo.")

        safe_log = (
            '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] '
            '"GET /index.html HTTP/1.1" 200 2326'
        )
        malicious_log = (
            '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] '
            '"GET /search?q=union+select HTTP/1.1" 200 2326'
        )

        incidents: list[Incident] = []
        for log_line in (safe_log, malicious_log):
            incident = self.pipeline.process_line(log_line)
            if incident is not None:
                incidents.append(incident)

        return incidents
