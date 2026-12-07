import pytest
import json
from app.parser.auto_parser import AutoDetectParser

from app.parser.json_parser import JsonParser
from app.parser.apache_parser import ApacheParser
from app.parser.nginx_parser import NginxParser
from app.parser.apache_combined_parser import ApacheCombinedParser

@pytest.fixture
def parser():
    return AutoDetectParser(
        parsers=[JsonParser(), NginxParser(), ApacheCombinedParser()],
        fallback=ApacheParser()
    )

def test_parse_auto_apache_common(parser):
    line = '127.0.0.1 - - [10/Oct/2026:13:55:36 +0000] "GET /test HTTP/1.1" 200 1024'
    entry = parser.parse_line(line)
    assert entry is not None
    assert entry.ip_address == "127.0.0.1"

def test_parse_auto_json(parser):
    data = {
        "timestamp": "2026-10-10T13:55:36Z",
        "ip_address": "127.0.0.1",
        "method": "GET",
        "path": "/test",
        "protocol": "HTTP/1.1",
        "status_code": 200,
        "response_size": 1024,
    }
    line = json.dumps(data)
    entry = parser.parse_line(line)
    assert entry is not None
    assert entry.ip_address == "127.0.0.1"

def test_parse_auto_invalid(parser):
    assert parser.parse_line("completely invalid") is None
