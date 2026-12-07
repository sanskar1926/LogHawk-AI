"""Polling-based file monitoring for appended log entries."""

import time
from pathlib import Path
from typing import TextIO

from app.incidents.pipeline import ProcessingPipeline


class FileMonitor:
    """Continuously process log lines appended to a configured file."""

    def __init__(self, file_path: str, pipeline: ProcessingPipeline) -> None:
        """Initialize the monitor with a log file path and processing pipeline."""
        self.file_path = Path(file_path)
        self.pipeline = pipeline

    def start(self) -> None:
        """Monitor appended lines until interrupted with Ctrl+C."""
        file_handle: TextIO | None = None
        waiting_for_file = False

        try:
            while True:
                if file_handle is None:
                    if not self.file_path.is_file():
                        if not waiting_for_file:
                            print(f"Waiting for log file: {self.file_path}")
                            waiting_for_file = True
                        time.sleep(1)
                        continue

                    file_handle = self.file_path.open("r", encoding="utf-8")
                    file_handle.seek(0, 2)
                    waiting_for_file = False
                    print(f"Monitoring log file: {self.file_path}")

                line = file_handle.readline()
                if not line:
                    time.sleep(1)
                    continue

                self.pipeline.process_line(line)
        except KeyboardInterrupt:
            print("Log monitoring stopped.")
        finally:
            if file_handle is not None:
                file_handle.close()
