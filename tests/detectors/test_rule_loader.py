import pytest
import json
from pathlib import Path
from app.detectors.rule_loader import RuleLoader, DetectionRule

def test_rule_loader_file_not_found():
    loader = RuleLoader("non_existent_file.json")
    with pytest.raises(FileNotFoundError):
        loader.load_rules()

def test_rule_loader_invalid_json(tmp_path):
    file = tmp_path / "invalid.json"
    file.write_text("{invalid")
    loader = RuleLoader(file)
    with pytest.raises(ValueError, match="Malformed detection rule file"):
        loader.load_rules()

def test_rule_loader_not_list(tmp_path):
    file = tmp_path / "not_list.json"
    file.write_text('{"id": "R1"}')
    loader = RuleLoader(file)
    with pytest.raises(TypeError, match="expected a JSON array"):
        loader.load_rules()

def test_rule_loader_valid(tmp_path):
    file = tmp_path / "rules.json"
    rules = [
        {
            "id": "R1",
            "name": "SQLi",
            "description": "SQL Injection",
            "regex": "union+select",
            "severity": "HIGH",
            "confidence": 90,
            "enabled": True,
            "target_field": "path"
        },
        {
            "id": "R2", # invalid confidence
            "name": "XSS",
            "description": "Cross Site Scripting",
            "regex": "<script>",
            "severity": "HIGH",
            "confidence": "90",
            "enabled": True
        },
        {
            "id": "R3", # disabled
            "name": "LFI",
            "description": "Local File Inclusion",
            "regex": "\\.\\./",
            "severity": "HIGH",
            "confidence": 90,
            "enabled": False
        },
        {
            "id": "R4", # invalid regex
            "name": "Invalid Regex",
            "description": "Invalid",
            "regex": "[",
            "severity": "HIGH",
            "confidence": 90,
            "enabled": True
        }
    ]
    file.write_text(json.dumps(rules))
    loader = RuleLoader(file)
    loaded = loader.load_rules()
    
    assert len(loaded) == 1
    assert loaded[0].id == "R1"
    assert loaded[0].target_field == "path"

def test_rule_loader_invalid_string(tmp_path):
    file = tmp_path / "rules.json"
    rules = [
        {
            "id": "", # empty string
            "name": "SQLi",
            "description": "SQL Injection",
            "regex": "union+select",
            "severity": "HIGH",
            "confidence": 90,
            "enabled": True
        },
        {
            "id": "R1",
            "name": "SQLi",
            "description": "SQL Injection",
            "regex": "union+select",
            "severity": "HIGH",
            "confidence": 90,
            "enabled": True,
            "target_field": "" # empty target field
        },
        {
            "not_enough_fields": True
        }
    ]
    file.write_text(json.dumps(rules))
    loader = RuleLoader(file)
    loaded = loader.load_rules()
    assert len(loaded) == 0
