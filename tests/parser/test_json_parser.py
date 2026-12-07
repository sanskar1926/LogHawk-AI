import pytest
import json
from app.parser.json_parser import JsonParser

@pytest.fixture
def parser():
    return JsonParser()

def test_parse_valid_json(parser):
    data = {
        "timestamp": "2026-10-10T13:55:36Z",
        "ip_address": "127.0.0.1",
        "method": "GET",
        "path": "/test",
        "protocol": "HTTP/1.1",
        "status_code": 200,
        "response_size": 1024,
        "user_agent": "Mozilla",
        "referer": "http://example.com"
    }
    line = json.dumps(data)
    entry = parser.parse_line(line)
    assert entry is not None
    assert entry.ip_address == "127.0.0.1"
    assert entry.method == "GET"
    assert entry.path == "/test"
    assert entry.protocol == "HTTP/1.1"
    assert entry.status_code == 200
    assert entry.response_size == 1024
    assert entry.referer == "http://example.com"
    assert entry.user_agent == "Mozilla"

def test_parse_invalid_json(parser):
    assert parser.parse_line("{invalid json") is None

def test_parse_missing_fields(parser):
    data = {"timestamp": "2026-10-10T13:55:36Z"}
    assert parser.parse_line(json.dumps(data)) is None

def test_parse_none(parser):
    assert parser.parse_line(None) is None # type: ignore
