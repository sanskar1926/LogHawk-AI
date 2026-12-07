import json
from app.parser.parser_factory import ParserFactory

parser = ParserFactory.get_parser("auto")

# 1. Apache Common
apache = '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.1" 200 2326'
assert parser.parse_line(apache) is not None, "Apache Common failed"

# 2. Apache Combined
combined = '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.1" 200 2326 "http://example.com" "Mozilla/5.0"'
assert parser.parse_line(combined) is not None, "Apache Combined failed"

# 3. Nginx
nginx = '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.1" 200 2326 "http://example.com" "Mozilla/5.0"'
assert parser.parse_line(nginx) is not None, "Nginx failed"

# 4. JSON
json_log = json.dumps({
    "timestamp": "2000-10-10T13:55:36-0700",
    "ip_address": "127.0.0.1",
    "method": "GET",
    "path": "/index.html",
    "protocol": "HTTP/1.1",
    "status_code": 200,
    "response_size": 2326
})
assert parser.parse_line(json_log) is not None, "JSON failed"

print("All parsers working correctly.")
