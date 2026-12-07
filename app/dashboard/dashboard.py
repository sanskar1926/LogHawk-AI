"""Live terminal dashboard for persisted LogHawk AI incidents."""

from collections import Counter

from textual.app import App, ComposeResult
from textual.containers import Horizontal, Vertical
from textual.widgets import DataTable, Label, Static

from app.database.database import SessionLocal, create_database
from app.database.models import AttackerProfile as AttackerProfileRecord
from app.database.models import Incident as IncidentRecord
from app.database.repository import AttackerProfileRepository, IncidentRepository


class LogHawkDashboard(App[None]):
    """Display live incident statistics, records, and attacker profiles."""

    TITLE = "LogHawk AI"
    SUB_TITLE = "Live Security Dashboard"
    CSS = """
    Screen {
        background: #10151c;
        color: #dce7f3;
    }

    #dashboard {
        height: 100%;
        padding: 1 2;
    }

    #app-title {
        height: 3;
        content-align: center middle;
        text-style: bold;
        color: #7dd3fc;
        background: #17212b;
        border: round #334155;
    }

    .stats-row {
        height: 7;
        margin-top: 1;
        align: center middle;
    }

    .stat-card {
        width: 1fr;
        height: 5;
        margin: 0 1;
        padding: 1 2;
        content-align: center middle;
        text-align: center;
        background: #17212b;
        border: round #334155;
    }

    #critical { color: #f87171; }
    #high { color: #fb923c; }
    #medium { color: #facc15; }
    #low { color: #4ade80; }

    .section-title {
        height: 1;
        margin-top: 1;
        margin-left: 1;
        text-style: bold;
        color: #38bdf8;
    }

    .data-table {
        height: 1fr;
        margin-top: 1;
        border: round #334155;
    }

    .empty-state {
        height: 3;
        content-align: center middle;
        color: #94a3b8;
    }
    """

    def __init__(self) -> None:
        """Initialize the dashboard's database access dependencies."""
        super().__init__()
        create_database()
        self._session = SessionLocal()
        self._repository = IncidentRepository(self._session)
        self._profile_repository = AttackerProfileRepository(self._session)

    def compose(self) -> ComposeResult:
        """Build the dashboard layout."""
        with Vertical(id="dashboard"):
            yield Static("LogHawk AI\nLive Security Dashboard", id="app-title")
            
            with Horizontal(classes="stats-row"):
                yield Label("Total Incidents\n0", classes="stat-card", id="total")
                yield Label("Critical\n0", classes="stat-card", id="critical")
                yield Label("High\n0", classes="stat-card", id="high")
                yield Label("Medium\n0", classes="stat-card", id="medium")
                yield Label("Low\n0", classes="stat-card", id="low")

            with Horizontal(classes="stats-row"):
                yield Label("Total Profiles\n0", classes="stat-card", id="total-profiles")
                yield Label("Highest Threat Score\n0.0", classes="stat-card", id="highest-score")
                yield Label("Top Attacker IP\nNone", classes="stat-card", id="top-ip")

            yield Label("Recent Incidents", classes="section-title")
            yield DataTable(id="incident-table", classes="data-table")
            yield Static("No incidents detected.", id="incident-empty-state", classes="empty-state")

            yield Label("Top Attackers", classes="section-title")
            yield DataTable(id="attackers-table", classes="data-table")
            yield Static("No attacker profiles found.", id="attackers-empty-state", classes="empty-state")

    def on_mount(self) -> None:
        """Configure the tables and begin periodic dashboard refreshes."""
        incident_table = self.query_one("#incident-table", DataTable)
        incident_table.add_columns(
            "Timestamp",
            "Source IP",
            "Attack Type",
            "Severity",
            "Confidence",
            "MITRE ID",
            "MITRE Name",
            "MITRE Tactic",
        )

        attackers_table = self.query_one("#attackers-table", DataTable)
        attackers_table.add_columns(
            "IP Address",
            "Threat Score",
            "Incident Count",
            "Known Attacks",
        )

        self.refresh_dashboard()
        self.set_interval(2, self.refresh_dashboard)

    def on_unmount(self) -> None:
        """Close the database session when the application exits."""
        self._session.close()

    def refresh_dashboard(self) -> None:
        """Load current incidents and profiles and update all widgets."""
        self._session.expire_all()
        incidents = self._repository.list_incidents()
        profiles = self._profile_repository.list_profiles(limit=5)
        severity_counts = Counter(incident.severity.upper() for incident in incidents)

        self._update_statistics(len(incidents), severity_counts)
        self._update_profile_statistics(profiles)
        self._update_incident_table(incidents)
        self._update_attackers_table(profiles)

    def _update_statistics(self, total: int, severity_counts: Counter[str]) -> None:
        """Update the incident total and individual severity widgets."""
        statistics = {
            "total": ("Total Incidents", total),
            "critical": ("Critical", severity_counts["CRITICAL"]),
            "high": ("High", severity_counts["HIGH"]),
            "medium": ("Medium", severity_counts["MEDIUM"]),
            "low": ("Low", severity_counts["LOW"]),
        }
        for widget_id, (label, value) in statistics.items():
            self.query_one(f"#{widget_id}", Label).update(f"{label}\n{value}")

    def _update_profile_statistics(self, profiles: list[AttackerProfileRecord]) -> None:
        """Update the profile summary widgets."""
        total_profiles = len(self._profile_repository.list_profiles(limit=100000))
        highest_score = profiles[0].threat_score if profiles else 0.0
        top_ip = profiles[0].ip_address if profiles else "None"

        self.query_one("#total-profiles", Label).update(f"Total Profiles\n{total_profiles}")
        self.query_one("#highest-score", Label).update(f"Highest Threat Score\n{highest_score:.1f}")
        self.query_one("#top-ip", Label).update(f"Top Attacker IP\n{top_ip}")

    def _update_incident_table(self, incidents: list[IncidentRecord]) -> None:
        """Replace displayed rows with the repository's most recent incidents."""
        table = self.query_one("#incident-table", DataTable)
        empty_state = self.query_one("#incident-empty-state", Static)
        table.clear(columns=False)

        if not incidents:
            empty_state.display = True
            return

        empty_state.display = False
        for incident in incidents:
            table.add_row(
                incident.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
                incident.source_ip,
                incident.attack_type,
                incident.severity,
                f"{incident.confidence}%",
                incident.mitre_technique_id or "N/A",
                incident.mitre_technique_name or "N/A",
                incident.mitre_tactic or "N/A",
            )

    def _update_attackers_table(self, profiles: list[AttackerProfileRecord]) -> None:
        """Replace displayed rows with the repository's top attacker profiles."""
        table = self.query_one("#attackers-table", DataTable)
        empty_state = self.query_one("#attackers-empty-state", Static)
        table.clear(columns=False)

        if not profiles:
            empty_state.display = True
            return

        empty_state.display = False
        for profile in profiles:
            table.add_row(
                profile.ip_address,
                f"{profile.threat_score:.1f}",
                str(profile.incident_count),
                profile.known_attacks,
            )


if __name__ == "__main__":
    LogHawkDashboard().run()
