"""Run the LogHawk AI application bootstrap demo."""

from app.application import LogHawkApplication


def main() -> None:
    """Initialize the application and report detected demo incidents."""
    application = LogHawkApplication()
    application.initialize()
    incidents = application.run_demo()
    if incidents:
        print(f"Detected {len(incidents)} incident(s).")


if __name__ == "__main__":
    main()
