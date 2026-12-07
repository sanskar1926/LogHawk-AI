import re
from app.detectors.rule_loader import DetectionRule
from app.detectors.regex_detector import RegexDetector
from app.parser.models import LogEntry
from datetime import datetime, timezone

# 1. Create a dummy rule with target_field = "user_agent"
rule = DetectionRule(
    id="test_1",
    name="Bad User Agent",
    description="Test bad user agent",
    pattern=re.compile(r"sqlmap", re.IGNORECASE),
    severity="HIGH",
    confidence=100,
    target_field="user_agent"
)

detector = RegexDetector()
# Override internal rules for test
detector._rules = [rule]

entry = LogEntry(
    timestamp=datetime.now(timezone.utc),
    ip_address="127.0.0.1",
    method="GET",
    path="/test?q=1",
    protocol="HTTP/1.1",
    status_code=200,
    response_size=1234,
    raw_line="raw",
    user_agent="Mozilla/5.0 (compatible; sqlmap/1.5)",
    referer="http://example.com"
)

result = detector.detect(entry)
print("Target User Agent Match:", result is not None and result.attack_type == "Bad User Agent")

# 2. Test fallback to path (default target_field)
rule2 = DetectionRule(
    id="test_2",
    name="Bad Path",
    description="Test bad path",
    pattern=re.compile(r"q=1", re.IGNORECASE),
    severity="HIGH",
    confidence=100,
)
detector._rules = [rule2]
result2 = detector.detect(entry)
print("Target Path Match (default):", result2 is not None and result2.attack_type == "Bad Path")

# 3. Test target url_path property
rule3 = DetectionRule(
    id="test_3",
    name="Bad URL Path",
    description="Test bad url path",
    pattern=re.compile(r"/test", re.IGNORECASE),
    severity="HIGH",
    confidence=100,
    target_field="url_path"
)
detector._rules = [rule3]
result3 = detector.detect(entry)
print("Target URL Path Match:", result3 is not None and result3.attack_type == "Bad URL Path")

# 4. Test target query_parameters property
rule4 = DetectionRule(
    id="test_4",
    name="Bad Query",
    description="Test bad query",
    pattern=re.compile(r"q=1", re.IGNORECASE),
    severity="HIGH",
    confidence=100,
    target_field="query_parameters"
)
detector._rules = [rule4]
result4 = detector.detect(entry)
print("Target Query Parameters Match:", result4 is not None and result4.attack_type == "Bad Query")

# 5. Test target status_code integer property
rule5 = DetectionRule(
    id="test_5",
    name="Bad Status Code",
    description="Test bad status code",
    pattern=re.compile(r"200", re.IGNORECASE),
    severity="HIGH",
    confidence=100,
    target_field="status_code"
)
detector._rules = [rule5]
result5 = detector.detect(entry)
print("Target Status Code Match:", result5 is not None and result5.attack_type == "Bad Status Code")
