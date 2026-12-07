import pytest
from app.parser.nginx_parser import NginxParser

@pytest.fixture
def parser():
    return NginxParser()

def test_parse_valid_nginx(parser):
    line = '127.0.0.1 - - [10/Oct/2026:13:55:36 +0000] "GET /test HTTP/1.1" 200 1024 "-" "Mozilla/5.0"'
    entry = parser.parse_line(line)
    assert entry is not None
    assert entry.ip_address == "127.0.0.1"
    assert entry.method == "GET"
    assert entry.path == "/test"
    assert entry.protocol == "HTTP/1.1"
    assert entry.status_code == 200
    assert entry.response_size == 1024
    assert entry.referer == "-"
    assert entry.user_agent == "Mozilla/5.0"

def test_parse_invalid_line(parser):
    assert parser.parse_line("invalid line") is None

def test_parse_none(parser):
    assert parser.parse_line(None) is None # type: ignore
