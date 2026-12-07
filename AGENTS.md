# LogHawk AI Engineering Handbook

> **This is the authoritative engineering reference for every developer and AI agent working on LogHawk AI.**
> **Read this document in its entirety before touching a single line of code.**

---

## 1. Project Overview

**LogHawk AI** is an offline, AI-assisted Security Operations Center (SOC) tool written in Python. It monitors web server log files in real time, identifies security threats using configurable regex-based detection rules, enriches every detection with MITRE ATT&CK framework metadata, persists incidents to a local SQLite database, and presents live security statistics through a dark-themed terminal dashboard.

The system is designed to operate entirely offline — no cloud services, no external APIs during core operation — making it suitable for air-gapped environments, privacy-sensitive networks, and resource-constrained deployments. A local Large Language Model served via Ollama is planned as the AI reasoning layer.

| Property         | Value                                                        |
|------------------|--------------------------------------------------------------|
| **Name**         | LogHawk AI                                                   |
| **Version**      | 2.0.0                                                        |
| **Language**     | Python 3.10+                                                 |
| **License**      | See `LICENSE` in the project root                            |
| **Entry Point**  | `main.py`                                                    |
| **Database**     | SQLite (`database/loghawk.db`)                               |
| **Dashboard**    | Textual TUI (`app/dashboard/dashboard.py`)                   |

---

## 2. Project Vision

LogHawk AI aims to give a single security analyst the detection and triage capability of a full SOC team by combining:

- **Deterministic threat detection** — Fast, reliable regex rules that work without any network access.
- **AI-augmented reasoning** — Offline LLM inference via Ollama generates contextual threat analysis, confidence validation, and mitigation recommendations.
- **MITRE ATT&CK enrichment** — Every detection is automatically linked to an ATT&CK technique, tactic, and reference URL so analysts immediately understand the threat category.
- **Persistent incident management** — All incidents are stored in a local SQLite database, enabling historical trend analysis and auditing.
- **Live terminal dashboard** — A Textual TUI provides a real-time view of security events without requiring a browser or external service.
- **Configurable notifications** — Alerts are delivered via desktop notifications, Telegram, or email based on operator preference.
- **Extensible architecture** — New log formats, detection rules, and notification channels can be added without modifying the core pipeline.

---

## 3. Current Development Status

This table is the single source of truth for module completion. Update it whenever a module changes status.

| Module                                       | Status          | Notes                                                                              |
|----------------------------------------------|-----------------|------------------------------------------------------------------------------------|
| `app/config/constants.py`                    | ✅ Complete      | All severity, status, and source constants                                        |
| `app/config/settings.py`                     | ✅ Complete      | Pydantic-based environment configuration with defaults                             |
| `app/utils/logger.py`                        | ✅ Complete      | Cached parent/child logger, console + file handlers                                |
| `app/parser/models.py`                       | ✅ Complete      | `LogEntry` frozen dataclass                                                        |
| `app/parser/apache_parser.py`                | ✅ Complete      | Apache Common Log Format parser with error handling                                |
| `app/parser/parser_factory.py`               | ✅ Complete      | `ParserFactory.get_parser("apache")` supported                                     |
| `app/detectors/models.py`                    | ✅ Complete      | `DetectionResult` frozen dataclass                                                 |
| `app/detectors/rules.json`                   | ✅ Complete      | 5 rules: SQLI001, XSS001, PATH001, CMDI001, SENSITIVE001                          |
| `app/detectors/rule_loader.py`               | ✅ Complete      | Schema-validated, fault-tolerant JSON rule loader                                  |
| `app/detectors/regex_detector.py`            | ✅ Complete      | First-match detection against compiled regex rules                                 |
| `app/threat_intelligence/mitre_mapper.py`    | ✅ Complete      | JSON-backed MITRE ATT&CK lookup, graceful fallback to `"Unknown"`                 |
| `app/threat_intelligence/mitre_mapping.json` | ✅ Complete      | All 5 rule IDs mapped to ATT&CK techniques                                         |
| `app/incidents/models.py`                    | ✅ Complete      | `Incident` frozen dataclass with MITRE fields                                      |
| `app/incidents/pipeline.py`                  | ✅ Complete      | Protocol-driven `ProcessingPipeline` orchestrator                                  |
| `app/database/base.py`                       | ✅ Complete      | SQLAlchemy `DeclarativeBase`                                                       |
| `app/database/models.py`                     | ✅ Complete      | `Incident`, `AttackerProfile`, `NotificationHistory` ORM models                   |
| `app/database/database.py`                   | ✅ Complete      | Engine, session factory, `create_database()`, `get_session()` generator           |
| `app/database/repository.py`                 | ✅ Complete      | `save_incident()` and `list_incidents()` implemented                               |
| `app/monitor/file_monitor.py`                | ✅ Complete      | Blocking tail-style file monitor using `time.sleep(1)` polling                    |
| `app/dashboard/dashboard.py`                 | ✅ Complete      | Textual TUI with severity counters, incident table, 2-second auto-refresh         |
| `app/application.py`                         | ✅ Complete      | Bootstrap orchestrator: `initialize()` and `run_demo()`                            |
| `main.py`                                    | ⚠️ Partial      | Runs hardcoded demo only; no CLI, no dashboard launch, no `FileMonitor` wiring     |
| `app/llm/`                                   | ❌ Not started  | Directory + `__init__.py` only; no Ollama client or LLM logic                     |
| `app/notifications/`                         | ❌ Not started  | Directory + `__init__.py` only; no dispatchers implemented                         |
| `tests/`                                     | ❌ Not started  | Directory is empty; no tests written                                               |
| `docs/`                                      | ❌ Not started  | Directory is empty                                                                 |

---

## 4. High-Level Architecture

LogHawk AI follows a **linear, component-driven processing pipeline**. Each stage has one responsibility. Data flows in a single direction; there are no circular dependencies between modules.

```
Raw Log Line (str)
        │
        ▼
┌─────────────────────┐
│    ApacheParser      │  app/parser/apache_parser.py
│   (Log Parsing)      │  Regex → structured LogEntry
└──────────┬──────────┘
           │ LogEntry
           ▼
┌─────────────────────┐
│   RegexDetector      │  app/detectors/regex_detector.py
│  (Threat Detection)  │  LogEntry.path matched against rules.json
└──────────┬──────────┘
           │ DetectionResult
           ▼
┌─────────────────────┐
│    MITREMapper       │  app/threat_intelligence/mitre_mapper.py
│   (Enrichment)       │  rule_id → technique_id, tactic, reference_url
└──────────┬──────────┘
           │ Incident (frozen dataclass)
           ▼
┌─────────────────────┐
│ IncidentRepository   │  app/database/repository.py
│  (Persistence)       │  Writes to SQLite via SQLAlchemy ORM
└──────────┬──────────┘
           │
           ▼
    SQLite loghawk.db
           │
           ▲ (DB poll every 2s)
┌─────────────────────┐
│  LogHawkDashboard    │  app/dashboard/dashboard.py
│   (Presentation)     │  Textual TUI — live severity counters + table
└─────────────────────┘
```

**Orchestration layer**: `LogHawkApplication` (`app/application.py`) bootstraps all components and wires them together at startup. `ProcessingPipeline` (`app/incidents/pipeline.py`) is the sole coordinator of the parse → detect → enrich → persist sequence.

**Protocol-based interfaces**: `ProcessingPipeline` depends on `LogParser`, `LogDetector`, and `IncidentPersistence` Protocol types — not concrete classes. This allows test doubles to be injected without modifying production code.

**Known architectural constraints**:
- `FileMonitor` is blocking (synchronous `while True` + `time.sleep`). It cannot share a thread with the Textual dashboard event loop.
- SQLite is single-writer. Multi-process or high-frequency concurrent writes are not supported.
- The dashboard opens its own `SessionLocal()` and keeps it alive for the application lifetime.

---

## 5. Folder Responsibilities

Every folder has a strict, non-overlapping responsibility. Place new code only where its domain belongs.

| Folder                       | Responsibility                                                                                          |
|------------------------------|---------------------------------------------------------------------------------------------------------|
| `app/`                       | Root application package. All source code. Each sub-package must have `__init__.py`.                   |
| `app/config/`                | Application-wide configuration only. `settings.py` (Pydantic model). `constants.py` (string literals). No business logic. |
| `app/parser/`                | Convert raw log text into structured `LogEntry` dataclasses. One parser per log format.                 |
| `app/detectors/`             | Analyze `LogEntry` objects for threats. Rules defined in `rules.json`. One detector per detection strategy. |
| `app/threat_intelligence/`   | Enrich detections with external threat context (MITRE ATT&CK, future CTI feeds).                       |
| `app/incidents/`             | Define the `Incident` dataclass and coordinate the full processing pipeline.                            |
| `app/database/`              | All persistence. ORM models, engine, session factory, and repository classes. No raw SQL.              |
| `app/monitor/`               | Read live log files and feed lines into the pipeline.                                                   |
| `app/llm/`                   | Reserved for offline LLM integration (Ollama client, prompt templates, response parsers).               |
| `app/notifications/`         | Reserved for alert dispatching (desktop, Telegram, email).                                              |
| `app/dashboard/`             | Textual terminal UI. Layout, styling, widget logic. No business logic.                                  |
| `app/utils/`                 | Shared helpers with no domain affiliation. `logger.py` only at present.                                |
| `database/`                  | Runtime SQLite file (`loghawk.db`). Auto-created. Never committed to version control.                   |
| `logs/`                      | Runtime log file (`loghawk.log`). Auto-created. Never committed to version control.                     |
| `scripts/`                   | Developer setup scripts. `setup.ps1` (Windows), `setup.sh` (Linux/macOS).                              |
| `tests/`                     | All automated tests. Mirror the `app/` structure. Currently empty.                                      |
| `docs/`                      | Extended documentation, diagrams, and design notes. Currently empty.                                    |

---

## 6. Technology Stack

| Category               | Library / Tool          | Version Constraint | Purpose                                    |
|------------------------|-------------------------|--------------------|--------------------------------------------|
| Configuration          | `pydantic`              | ≥2.8               | Data validation and settings model         |
| Configuration          | `pydantic-settings`     | ≥2.4               | `.env` file loading into `Settings`         |
| Configuration          | `python-dotenv`         | ≥1.0               | `.env` parsing                             |
| Terminal UI            | `rich`                  | ≥13.7              | Rich text rendering                        |
| Terminal UI            | `textual`               | ≥0.79              | Full-screen TUI framework (dashboard)      |
| Database               | `SQLAlchemy`            | ≥2.0               | ORM and database engine abstraction        |
| Database               | *(bundled)*             | —                  | SQLite via Python standard library         |
| Linting                | `ruff`                  | ≥0.5               | Fast linter and import sorter              |
| Type Checking          | `mypy`                  | ≥1.10              | Static type analysis                       |
| Formatting             | `black`                 | ≥24.4              | Code formatting                            |
| Testing                | `pytest`                | ≥8.2               | Test discovery and execution               |
| LLM (planned)          | Ollama (HTTP API)       | —                  | Local model inference (`qwen2.5:7b`)       |

---

## 7. Coding Standards

All code must satisfy these standards before it is considered complete.

### General Principles

- **Clarity over cleverness.** Code is read far more than it is written. Prefer the explicit, readable form.
- **Single Responsibility.** Each class and function does exactly one thing. If a function needs a comment to explain what its second responsibility is, split it.
- **Fail loudly.** Raise specific, informative exceptions. Never silently swallow errors.
- **Immutable data models.** Every dataclass that crosses a module boundary uses `@dataclass(frozen=True)`.
- **No global mutable state.** All state lives in class instances passed via dependency injection.
- **No circular imports.** Before importing a module, verify the import graph does not loop.

### Python Version

Target **Python 3.10+**. Use `X | Y` union syntax instead of `Optional[X]` or `Union[X, Y]`. Use `match` statements where they improve clarity.

---

## 8. Python Style Guide

### Type Hints

Every function, method, and class attribute must carry a full type annotation. No exceptions.

```python
# Correct
def detect(self, entry: LogEntry) -> DetectionResult | None:
    ...

# Wrong — missing return type
def detect(self, entry: LogEntry):
    ...
```

### Docstrings

Every module, public class, and public method must have a docstring.

```python
"""Module-level docstring: one or two sentences describing the file's domain."""


class RegexDetector:
    """Identify known suspicious request patterns in parsed Apache log entries."""

    def detect(self, entry: LogEntry) -> DetectionResult | None:
        """Return the first suspicious pattern found in a log entry's path."""
```

Rules:
- Module docstrings describe the file's domain responsibility.
- Class docstrings describe the class's role and invariants.
- Method docstrings describe observable behavior, not implementation details.
- Do not restate the function signature in the docstring.

### Import Order

Imports appear in three groups separated by a blank line:

```python
# 1. Standard library
import json
import re
from pathlib import Path

# 2. Third-party
from sqlalchemy.orm import Session

# 3. First-party (app.*)
from app.config.settings import settings
from app.database.models import Incident
```

Never use wildcard imports (`from module import *`). Never use relative imports unless unavoidable.

### Line Length

Maximum line length is **88 characters** (Black default). Black is the formatter of record.

### Formatting

Run `black app/ main.py` before every commit. Formatting is non-negotiable.

---

## 9. Naming Conventions

| Construct        | Convention             | Example                         |
|------------------|------------------------|---------------------------------|
| Module file      | `snake_case`           | `regex_detector.py`             |
| Package          | `snake_case`           | `threat_intelligence/`          |
| Class            | `PascalCase`           | `RegexDetector`                 |
| Public function  | `snake_case`           | `detect()`                      |
| Private member   | leading underscore     | `self._rules`                   |
| Constant         | `SCREAMING_SNAKE_CASE` | `DEFAULT_CONFIDENCE`            |
| Variable         | `snake_case`           | `incident_count`                |
| Type alias       | `PascalCase`           | `RuleMap`                       |
| Protocol         | `PascalCase`           | `LogParser`, `LogDetector`      |
| Test file        | `test_<module_name>`   | `test_apache_parser.py`         |
| Test function    | `test_<what_it_tests>` | `test_detect_sql_injection()`   |

---

## 10. Error Handling Standards

- Catch only the exceptions you expect and can handle meaningfully.
- Re-raise with context using `from error` when translating exceptions across layer boundaries.
- Never use a bare `except:` or `except Exception: pass`.
- Use `return None` to signal a legitimate no-result condition (e.g., no match found during parsing).

```python
# Correct
try:
    with path.open(encoding="utf-8") as f:
        return json.load(f)
except FileNotFoundError as error:
    raise FileNotFoundError(f"Rule file not found: {path}") from error
except json.JSONDecodeError as error:
    raise ValueError(f"Malformed rule file '{path}': {error.msg}.") from error

# Wrong
try:
    return json.load(open(path))
except Exception:
    pass
```

- **Parser errors**: Return `None` from `parse_line()` for malformed lines. Do not raise.
- **Detector errors**: A single bad rule must not disable others. Silently skip invalid rules in `RuleLoader._build_rule()`.
- **Repository errors**: Let database exceptions propagate to the caller; do not catch them in the repository.
- **LLM errors (future)**: Treat LLM failures as non-fatal. Fall back to `detected_by = REGEX` and log a warning.

---

## 11. Logging Standards

1. **Always use `get_logger(__name__)`** from `app/utils/logger.py`. Never call `logging.getLogger()` directly.
2. **Log level mapping**:

   | Level      | Use for                                                             |
   |------------|---------------------------------------------------------------------|
   | `DEBUG`    | Detailed diagnostic info — rule matching steps, parse attempts      |
   | `INFO`     | Normal operational events — incident detected, monitoring started   |
   | `WARNING`  | Unexpected but recoverable — malformed log line, missing MITRE map  |
   | `ERROR`    | Failures requiring attention — rule file missing, DB write failure  |
   | `CRITICAL` | Application-level failures that may cause shutdown                  |

3. **Never log sensitive data** — passwords, tokens, API keys, full request bodies.
4. **Log level is controlled by `settings.LOG_LEVEL`**. Never hard-code a level inside a module.
5. **The log file is `logs/loghawk.log`**. This directory is created automatically by the logger.

---

## 12. Configuration Rules

1. All configurable values are fields of `Settings` in `app/config/settings.py`.
2. All default values and string constants are defined in `app/config/constants.py`.
3. `settings.py` imports defaults from `constants.py` — this is the only allowed direction.
4. The `settings` singleton (`settings = Settings()`) is instantiated once at module load. Import it as:
   ```python
   from app.config.settings import settings
   ```
5. `Settings` fields are read-only at runtime. Never mutate a settings field.
6. To add a new configurable value:
   - Add the constant to `constants.py`.
   - Add the field to `Settings` with the constant as its default.
   - Add the key to `.env.example` with a representative value.
7. Never call `os.environ` directly. All environment access goes through `Settings`.
8. Secrets (API keys, passwords) exist only in `.env`. They must never be committed to version control.

---

## 13. Database Rules

1. **SQLAlchemy ORM only.** Raw SQL strings are prohibited in application code.
2. **All ORM models live in `app/database/models.py`.** Never define ORM models in other modules.
3. **All ORM models inherit from `Base`** defined in `app/database/base.py`.
4. **Session management** follows the generator pattern in `app/database/database.py`. For long-lived contexts (dashboard), use `SessionLocal()` directly and close the session explicitly.
5. **Commit discipline**: Call `session.commit()` after every write. Never leave uncommitted writes in a session.
6. **Refresh after commit**: Call `session.refresh(record)` after `session.commit()` to load server-generated values (`id`, `timestamp`).
7. **Session lifetime**: Sessions must be closed when the owning component is destroyed. See `LogHawkDashboard.on_unmount()`.
8. **Schema evolution**: New columns must be nullable or have a default so they do not break existing databases. Document any migration plan in the commit message.
9. The `database/loghawk.db` file is runtime data. It must be in `.gitignore` and must never be committed.

---

## 14. Repository Pattern Rules

1. All database access goes through a repository class. Never call `session.add()`, `session.execute()`, or `session.query()` outside a repository.
2. Repositories are initialized with a session injected by the caller. Never create a session inside a repository.
3. Each repository method returns typed Python objects, not raw database rows.
4. `IncidentRepository` is the sole repository for `Incident` records. If `AttackerProfile` or `NotificationHistory` access is needed, add `AttackerProfileRepository` and `NotificationHistoryRepository` in `app/database/repository.py`.
5. Repositories must not contain business logic. Filtering, ordering, and limiting are acceptable. Threat scoring, rule evaluation, and notification triggering are not.
6. All list methods must accept a `limit` parameter (default 100) to prevent unbounded queries.

---

## 15. Processing Pipeline Rules

1. **`ProcessingPipeline.process_line()` is the single entry point** for processing any log line. Never call the parser, detector, or mapper directly from outside the pipeline.
2. **The pipeline is protocol-driven.** `LogParser`, `LogDetector`, and `IncidentPersistence` Protocols are used — not concrete types. Never replace Protocols with concrete imports in `pipeline.py`.
3. **The pipeline is linear and sequential**: parse → detect → enrich → persist. No branching or conditional flows inside the pipeline. If any step returns `None`, the pipeline returns `None` immediately.
4. **Persistence is optional.** Passing `repository=None` produces in-memory incidents without persisting them. This behavior must be preserved for tests.
5. **The pipeline does not own a session.** The session is owned by `LogHawkApplication` and injected via the repository.
6. **Thread safety**: `process_line()` has no mutable instance state. It is safe to call repeatedly from a single thread.

---

## 16. Detection Engine Rules

1. **All detection patterns live in `app/detectors/rules.json`.** Never hard-code regex patterns in Python source files.
2. **Every rule must have all required fields**: `id`, `name`, `description`, `regex`, `severity`, `confidence`, `enabled`.
3. **Rule IDs must be globally unique** (e.g., `SQLI001`). The ID is the foreign key linking a rule to its MITRE mapping.
4. **Severity values must be exactly**: `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL` (from `constants.py`).
5. **Confidence is an integer between 0 and 100.**
6. **Disabled rules** (`"enabled": false`) are silently skipped by `RuleLoader`. This is the correct way to deactivate a rule without deleting it.
7. **`RegexDetector.detect()` returns the first match only.** Rules are evaluated in the JSON array order. Place higher-priority rules earlier.
8. **All patterns compile with `re.IGNORECASE`.** Do not rely on case-specific matching.
9. **A single malformed rule must not disable other rules.** `RuleLoader._build_rule()` silently skips invalid entries — preserve this behavior.
10. **Every new rule must have a corresponding MITRE mapping** added simultaneously to `mitre_mapping.json`.
11. **Review new rules for ReDoS** (Regular Expression Denial of Service) before merging. Catastrophically backtracking patterns can freeze the detector thread.

---

## 17. MITRE ATT&CK Integration Rules

1. **All MITRE mappings live in `app/threat_intelligence/mitre_mapping.json`.** Never hard-code ATT&CK data in Python source files.
2. **Each mapping is keyed by the detection rule ID** (e.g., `"SQLI001"`). The key must exactly match the `id` field in `rules.json`.
3. **Every mapping entry must have all four fields**: `technique_id`, `technique_name`, `tactic`, `reference_url`. Entries missing a field are silently skipped by `MITREMapper`.
4. **`MITREMapper.get_mapping()` must never raise an exception.** It returns `UNKNOWN_MAPPING` when a rule ID is not found. Preserve this fallback.
5. **Reference URLs must follow the format**: `https://attack.mitre.org/techniques/<technique_id>/`.
6. **Do not modify `MITRE_FIELDS` or `UNKNOWN_MAPPING`** in `mitre_mapper.py` without a full impact analysis — every incident dataclass depends on these field names.

---

## 18. Dashboard Rules

1. `LogHawkDashboard` is a Textual `App` subclass and must remain in `app/dashboard/dashboard.py`.
2. **The dashboard polls the database, not the pipeline.** It reads persisted incidents via `IncidentRepository` every 2 seconds. It does not receive incidents through events or callbacks.
3. **The dashboard creates its own `SessionLocal()` session** in `__init__` and closes it in `on_unmount()`. This pattern must not change.
4. **`session.expire_all()` is called before each refresh** to prevent stale SQLAlchemy identity-map cache from hiding new data.
5. **All CSS is inline** in the `CSS` class attribute. Do not use external `.tcss` files.
6. **All widget IDs in `compose()` must match** those queried in `query_one()`. Mismatched IDs raise runtime errors.
7. **Do not add business logic to the dashboard.** Data transformation beyond display formatting belongs in a service or repository layer.
8. **The 2-second refresh interval** (`set_interval(2, self.refresh_dashboard)`) must not be reduced without measuring database query load impact.

---

## 19. AI Module Guidelines

The `app/llm/` directory is reserved for offline LLM integration. When this module is implemented:

1. Use the Ollama REST API (`http://localhost:11434`) configured via `settings.OLLAMA_HOST`.
2. The model name is configured via `settings.MODEL_NAME` (default: `qwen2.5:7b`). Never hard-code it.
3. The LLM is a **non-critical component.** LLM failures must be caught, logged as a warning, and the pipeline must fall back to regex-only results.
4. All data derived from log lines that enters a prompt must be clearly delimited. Treat LLM responses as untrusted output requiring structured parsing before use (prompt injection defense).
5. Prompt templates must be defined as string constants or loaded from files — never constructed with f-strings concatenating raw log data directly.
6. LLM calls must be made asynchronously or in a worker thread. They must never block the Textual event loop.
7. The `detected_by` field on an incident must be set to `AI` when the LLM provides the primary classification, `REGEX` when only the detector fires, and `HYBRID` when both contribute.

---

## 20. Notification Module Guidelines

The `app/notifications/` directory is reserved for all alerting functionality. When this module is implemented:

1. Each delivery channel (desktop, Telegram, email) is a separate class in its own file within `app/notifications/`.
2. All notification settings (`EMAIL_ENABLED`, `TELEGRAM_ENABLED`, `DESKTOP_NOTIFICATIONS`) are read from `settings`. Never hard-code them.
3. Notification credentials (Telegram bot token, SMTP password) must come from `settings` which reads them from `.env`. Never commit credentials.
4. Every notification attempt must be logged and recorded in the `NotificationHistory` ORM table via a dedicated repository method.
5. Notification failures must never crash the processing pipeline. Catch exceptions, log the error, and continue.
6. Notifications should only fire for `HIGH` and `CRITICAL` severity incidents by default, with the threshold configurable via settings.

---

## 21. Performance Guidelines

1. **Regex patterns compile once at startup** inside `RuleLoader.load_rules()`. Never compile regex inside a per-line loop.
2. **MITRE mappings load once at startup** in `MITREMapper.__init__()`. Never read the JSON file per incident.
3. **The file monitor polls every 1 second** (`time.sleep(1)`). Do not reduce this interval without measuring I/O impact.
4. **The dashboard refreshes every 2 seconds.** Do not reduce this without measuring database query load.
5. **`list_incidents()` is capped at 100 records.** Do not remove this limit. Add pagination if more data must be shown.
6. **SQLite is single-writer and suitable for single-operator use only.** Concurrent multi-process writes are not supported.
7. **Do not perform blocking I/O on the Textual event loop thread.** Use `asyncio.create_task()` or `threading.Thread` with a thread-safe queue for file monitoring alongside the dashboard.

---

## 22. Security Guidelines

1. **All log-derived data is untrusted.** Never evaluate, execute, or pass extracted log values to system calls or shell commands.
2. **SQLAlchemy parameterized queries** are used throughout the ORM layer. Never construct SQL strings from log-derived values.
3. **The `.env` file contains secrets.** It is listed in `.gitignore` and must never be committed. Only `.env.example` (with no real values) is committed.
4. **File monitor paths must be validated** against a configured allowlist before being passed to `FileMonitor`. Never accept user-supplied log paths without validation.
5. **New regex rules must be reviewed for ReDoS** before deployment.
6. **LLM prompt injection**: Log-derived data placed into LLM prompts must be clearly delimited. LLM responses must be parsed as untrusted strings — never `eval()`-ed.
7. **Notification credentials** (Telegram tokens, SMTP passwords) must appear only in `.env` and must never be logged.
8. **No hardcoded credentials, API keys, or secrets** anywhere in source code. `ruff` and code review must catch any violations.

---

## 23. Testing Standards

1. All tests live in `tests/`. The directory structure mirrors `app/` — e.g., `tests/parser/test_apache_parser.py`.
2. Use **`pytest`** for all test discovery and execution.
3. **Unit tests must be fully isolated.** Use `unittest.mock.patch` or Protocol-based injection to avoid real database, filesystem, or network access.
4. **Every new module must have a corresponding test module** before it is considered complete.
5. **Coverage targets**:

   | Module                          | Target    |
   |---------------------------------|-----------|
   | `app/parser/`                   | 100%      |
   | `app/detectors/`                | 100%      |
   | `app/incidents/pipeline.py`     | 100%      |
   | `app/database/repository.py`    | ≥90% (in-memory SQLite engine) |
   | All other modules               | ≥80%      |

6. Use `@pytest.mark.parametrize` for edge cases: malformed log lines, boundary confidence values, missing MITRE mappings.
7. Run the full test suite before every commit:
   ```bash
   pytest tests/ -v
   ```
8. Tests for the `app/llm/` and `app/notifications/` modules must be written alongside those modules.

---

## 24. Documentation Standards

1. Every new public module, class, and method must have a docstring (see Section 8).
2. The `docs/` directory is reserved for extended design documents, architecture diagrams, and decision records.
3. When a non-obvious architectural decision is made, add an Architecture Decision Record (ADR) to `docs/`.
4. `README.md` must be kept up to date with the current quickstart instructions. It must never be left with only 4 lines.
5. `AGENTS.md` (this file) must be updated whenever the module status table changes or new rules are established.

---

## 25. Git Commit Guidelines

Follow **Conventional Commits** format:

```
<type>(<scope>): <short summary in present tense>

<optional body>
```

| Type       | When to use                                         |
|------------|-----------------------------------------------------|
| `feat`     | A new feature or module                             |
| `fix`      | A bug fix                                           |
| `refactor` | Code change that is neither a fix nor a new feature |
| `test`     | Adding or updating tests                            |
| `docs`     | Documentation only changes                         |
| `chore`    | Build scripts, CI configuration, tooling changes    |
| `perf`     | Performance improvements                            |

**Examples:**

```
feat(llm): add Ollama HTTP client with retry logic
fix(detector): prevent false positive on semicolons in query strings
test(parser): add parametrize tests for malformed Apache log lines
docs(agents): update module status table after llm implementation
```

- Write summaries in the **present tense imperative** ("add", "fix", "update" — not "added", "fixed").
- Limit the summary line to 72 characters.
- Reference the relevant module in the scope.

---

## 26. Code Review Checklist

Before approving or merging any change, verify:

- [ ] The change implements only what was requested — nothing more.
- [ ] All new code has full type annotations.
- [ ] All new public classes and methods have docstrings.
- [ ] No hardcoded values — severity strings, file paths, model names, credentials.
- [ ] No raw SQL strings anywhere.
- [ ] No new global mutable state introduced.
- [ ] No circular imports introduced.
- [ ] All new constants are in `constants.py`.
- [ ] All new configurable values are in `settings.py` and `.env.example`.
- [ ] Error handling is specific and informative.
- [ ] Logging uses `get_logger(__name__)` — not `print()` or `logging.getLogger()`.
- [ ] `ruff check` passes with zero violations.
- [ ] `mypy --strict` passes with zero errors.
- [ ] `python main.py` runs successfully.
- [ ] The existing demo pipeline (safe + malicious log lines) still behaves correctly.
- [ ] No unrelated files were modified.
- [ ] New tests are written for all new logic.
- [ ] The module status table in `AGENTS.md` is updated if applicable.

---

## 27. Validation Checklist

Run every check in this list before considering any implementation complete. Report each result in the response.

### Ruff — Linting
```bash
ruff check app/ main.py
```
**Pass**: Zero violations.

### MyPy — Type Checking
```bash
mypy app/ main.py --strict
```
**Pass**: Zero errors.

### Black — Formatting
```bash
black --check app/ main.py
```
**Pass**: No files would be reformatted.

### Project Bootstrap
```bash
python main.py
```
**Pass**: Runs without exceptions. Prints "Detected 1 incident(s)."

### Existing Pipeline Verification
Mentally trace both demo log lines from `LogHawkApplication.run_demo()`:
- `GET /index.html HTTP/1.1` → must produce `None` (no incident).
- `GET /search?q=union+select HTTP/1.1` → must produce an `Incident` with `attack_type = "SQL Injection"`.

### No Unrelated Files Modified
Review the diff. Every changed file must be required by the task.

### No Hardcoded Values
Scan new code for inline severity strings, paths, model names, credentials, or magic numbers that should be constants or settings.

### New Tests Present
If new logic was added, corresponding tests in `tests/` must exist.

---

## 28. Things That Must Never Be Done

This section lists absolute prohibitions. Violations must be reverted immediately.

| Prohibition                                                               | Reason                                                          |
|---------------------------------------------------------------------------|-----------------------------------------------------------------|
| Use raw SQL strings in application code                                   | SQL injection risk; breaks the ORM abstraction                  |
| Hard-code severity strings, model names, or file paths in Python files    | Configuration belongs in `constants.py` or `settings.py`        |
| Use `print()` for application output outside demo/test code               | All output goes through `get_logger()`                          |
| Create ORM models outside `app/database/models.py`                       | Breaks the single-base-class invariant                          |
| Commit `database/loghawk.db`, `logs/loghawk.log`, or `.env`              | These are runtime artefacts and may contain sensitive data       |
| Create circular imports between modules                                   | Causes `ImportError` at startup                                 |
| Mutate a `frozen=True` dataclass                                          | Violates immutability contract; raises `FrozenInstanceError`    |
| Mutate `settings` fields at runtime                                       | Configuration is read-only after startup                        |
| Remove or rename a public method without updating all callers             | Breaks backward compatibility                                   |
| Bypass `ProcessingPipeline` to call the parser or detector directly       | Breaks pipeline integrity; skips enrichment and persistence     |
| Introduce a new dependency without updating `requirements.txt`            | Causes `ModuleNotFoundError` in fresh installs                  |
| Run blocking I/O on the Textual event loop thread                         | Freezes the dashboard UI                                        |
| Log sensitive data (passwords, tokens, raw user input)                    | Security and privacy violation                                  |
| `eval()` or `exec()` any log-derived or LLM-generated content            | Remote code execution risk                                      |
| Delete or disable a working test                                          | Masks regressions                                               |

---

## 29. Development Workflow

Every task, regardless of size, follows this exact sequence. Do not skip steps.

### Step 1 — Read AGENTS.md
Before writing any code, read this file completely. Identify which sections apply to the task.

### Step 2 — Analyze the Existing Code
Open and read every file relevant to the task. Trace the data flow for the feature you are implementing. Understand integration points, existing interfaces, and constraints.

### Step 3 — Implement Only What Was Requested
Make the smallest change that correctly fulfills the instruction. Do not refactor unrelated code. Do not add unsolicited features. Do not change existing public function signatures.

### Step 4 — Run the Validation Checklist
Execute every check in Section 27. Fix all failures before proceeding. Do not skip checks because the change "seems safe."

### Step 5 — Respond in the Expected Format
Use the response format defined in Section 31. All sections are required. Do not omit any heading.

---

## 30. AI Agent Rules

The following rules govern every AI coding session. They exist to protect a production-grade codebase from well-intentioned but harmful changes.

1. **Read AGENTS.md before every implementation.** This is not optional. Every session starts here.
2. **Analyze the existing code before writing code.** Read every relevant file before making a change. Never assume — verify.
3. **Never redesign the project architecture.** The linear pipeline is the established pattern. Do not introduce event queues, pub-sub systems, dependency injection containers, or alternative orchestration without an explicit instruction and design review.
4. **Never modify unrelated modules.** If the task is to add an Ollama client, only touch `app/llm/`. Do not "improve" `pipeline.py` or `dashboard.py` while you are there.
5. **Never remove working functionality.** If existing code works and is not part of the task, leave it exactly as it is.
6. **Preserve backward compatibility.** Do not change the signature of any existing public method or the schema of any existing ORM model or dataclass without explicit instruction.
7. **Prefer extending existing modules over creating new files.** If a method fits naturally in an existing class without violating its responsibility, add it there. Create a new module only when a genuinely new domain concept is introduced.
8. **Keep changes minimal and maintainable.** The best solution is the smallest correct solution. Do not over-engineer. Do not introduce new third-party libraries without clear justification and a `requirements.txt` update.
9. **Follow the existing coding style exactly.** Match the docstring format, import order, naming conventions, and error handling patterns of the surrounding code.
10. **Explain every architectural decision** in the response. If a trade-off was made, name what was traded and why.
11. **Ask for clarification instead of guessing** when requirements are ambiguous. A wrong assumption that ships is harder to fix than a delayed clarification.
12. **Never introduce a circular import.** Verify the import graph before adding any cross-module import.
13. **Honor the Protocol pattern.** If the pipeline needs a new dependency, define a new `Protocol` type in `pipeline.py` rather than importing a concrete implementation.
14. **Never hardcode a value that belongs in `constants.py` or `settings.py`.**
15. **Every new file must have a module-level docstring** describing its domain responsibility in one or two sentences.

---

## 31. Expected Response Format After Every Task

After completing any implementation, respond using this exact structure. All sections are mandatory.

---

## Objective

One sentence stating exactly what the task required and what was delivered.

---

## Files Created

| File | Purpose |
|------|---------|
| `app/llm/client.py` | Ollama HTTP client for offline LLM inference |

If no files were created, write: *None.*

---

## Files Modified

| File | What Changed |
|------|--------------|
| `app/incidents/pipeline.py` | Added optional `llm_analyzer` parameter with Protocol type |

If no existing files were modified, write: *None.*

---

## Summary of Changes

A technical narrative describing:
- What was implemented and why the design was chosen.
- How the new code integrates with the existing architecture.
- Any trade-offs or alternatives considered.
- References to specific function names, class names, and module paths.

---

## Validation Performed

Report every item from Section 27:

- [x] `ruff check app/ main.py` — passed, 0 violations
- [x] `mypy app/ main.py --strict` — passed, 0 errors
- [x] `black --check app/ main.py` — passed, no changes required
- [x] `python main.py` — succeeded, printed "Detected 1 incident(s)."
- [x] Demo pipeline: safe line → `None`, malicious line → `Incident(attack_type="SQL Injection")`
- [x] No unrelated files modified
- [x] No hardcoded values introduced
- [x] New tests added in `tests/llm/test_client.py`

---

## Risks

Any known limitations, potential false positives, concurrency concerns, performance implications, or future compatibility issues introduced by this change.

---

## Notes

Clarifications, alternative approaches considered, follow-up tasks for future sessions, or open questions that remain.

---

*This handbook was created from analysis of the LogHawk AI codebase at version 2.0.0.*
*It must be updated whenever module status changes or new engineering rules are established.*
