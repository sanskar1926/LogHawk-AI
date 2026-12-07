import pytest
import os
from unittest.mock import patch
from app.parser.parser_factory import ParserFactory
from app.parser.apache_parser import ApacheParser
from app.parser.apache_combined_parser import ApacheCombinedParser
from app.parser.nginx_parser import NginxParser
from app.parser.json_parser import JsonParser
from app.parser.auto_parser import AutoDetectParser
from app.config.settings import settings

def test_parser_factory_auto():
    parser = ParserFactory.get_parser("auto")
    assert isinstance(parser, AutoDetectParser)

def test_parser_factory_apache():
    parser = ParserFactory.get_parser("apache")
    assert isinstance(parser, ApacheParser)

def test_parser_factory_apache_combined():
    parser = ParserFactory.get_parser("apache_combined")
    assert isinstance(parser, ApacheCombinedParser)

def test_parser_factory_nginx():
    parser = ParserFactory.get_parser("nginx")
    assert isinstance(parser, NginxParser)

def test_parser_factory_json():
    parser = ParserFactory.get_parser("json")
    assert isinstance(parser, JsonParser)

def test_parser_factory_fallback():
    with pytest.raises(ValueError, match="Unsupported parser type: unknown_format"):
        ParserFactory.get_parser("unknown_format")
