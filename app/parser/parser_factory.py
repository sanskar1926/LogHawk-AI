"""Factory for constructing supported log parsers."""

from app.incidents.pipeline import LogParser
from app.parser.apache_combined_parser import ApacheCombinedParser
from app.parser.apache_parser import ApacheParser
from app.parser.auto_parser import AutoDetectParser
from app.parser.json_parser import JsonParser
from app.parser.nginx_parser import NginxParser


class ParserFactory:
    """Provide parser instances for supported log source formats."""

    @staticmethod
    def get_parser(parser_type: str = "auto") -> LogParser:
        """Return the parser that handles the requested log format."""
        parser_type = parser_type.lower()
        
        if parser_type == "apache":
            return ApacheParser()
        elif parser_type == "apache_combined":
            return ApacheCombinedParser()
        elif parser_type == "nginx":
            return NginxParser()
        elif parser_type == "json":
            return JsonParser()
        elif parser_type == "auto":
            return AutoDetectParser(
                parsers=[
                    JsonParser(),
                    NginxParser(),
                    ApacheCombinedParser(),
                ],
                fallback=ApacheParser(),
            )

        raise ValueError(f"Unsupported parser type: {parser_type}")
