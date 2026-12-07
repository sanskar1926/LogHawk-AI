import pytest
import os
from unittest.mock import patch, MagicMock
from app.application import LogHawkApplication
from app.incidents.models import Incident
from app.config.settings import settings

def test_application_initialization():
    with patch("app.application.create_database") as mock_create_db:
        app = LogHawkApplication()
        app.initialize()
        
        mock_create_db.assert_called_once()
        assert app.session is not None
        assert app.repository is not None
        assert app.parser is not None
        assert app.detector is not None
        assert app.notifier is not None
        assert app.pipeline is not None

def test_application_run_demo():
    app = LogHawkApplication()
    with patch("app.application.create_database"):
        app.initialize()
        
        # mock parser or just let it use real parser (since settings.LOG_FORMAT='auto' probably)
        incidents = app.run_demo()
        assert isinstance(incidents, list)
        
        if len(incidents) > 0:
            assert incidents[0].source_ip == "127.0.0.1"

def test_application_run_demo_not_initialized():
    app = LogHawkApplication()
    with pytest.raises(RuntimeError, match="Application must be initialized before running the demo."):
        app.run_demo()
