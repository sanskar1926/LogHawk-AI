import asyncio
import os
from backend.app.database.session import SessionLocal
from backend.app.services.log_collector import LogCollector
from backend.app.core.logging import logger

class ContinuousLogMonitor:
    def __init__(self, log_file: str, poll_interval: float = 2.0):
        self.log_file = log_file
        self.poll_interval = poll_interval
        self._running = False
        self._task = None
        self.collector = LogCollector(self.log_file)

    def _run_once(self) -> int:
        db = SessionLocal()
        try:
            return self.collector.process_new_logs(db)
        finally:
            db.close()

    async def _monitor_loop(self):
        logger.info(f"Starting continuous log monitor for {self.log_file} (interval: {self.poll_interval}s)")

        while self._running:
            try:
                detections = await asyncio.to_thread(self._run_once)
                if detections > 0:
                    logger.info(f"Monitor processed {detections} new detection(s).")
            except Exception as e:
                logger.error(f"Error in continuous monitor: {e}")

            await asyncio.sleep(self.poll_interval)
            
    def start(self):
        if not self._running:
            self._running = True
            self._task = asyncio.create_task(self._monitor_loop())

    async def stop(self):
        if self._running:
            self._running = False
            if self._task:
                await self._task
            logger.info("Continuous log monitor stopped.")

