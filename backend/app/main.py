from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from backend.app.core.config import settings
from backend.app.core.logging import logger
from backend.app.core.exceptions import (
    http_exception_handler,
    validation_exception_handler,
    global_exception_handler,
)
from backend.app.core.middleware import TimingMiddleware

from backend.app.api.routes import health
from backend.app.api.routes import dashboard
from backend.app.api.routes import incidents
from backend.app.api.routes import notifications
from backend.app.api.routes import mitre
from backend.app.api.routes import threat_intel
from backend.app.api.routes import investigation
from backend.app.api.routes import live_monitoring
import os
from backend.app.services.continuous_monitor import ContinuousLogMonitor

# Create global monitor instance
monitor_instance = ContinuousLogMonitor(
    os.path.join(settings.LOGHAWK_DATA_DIR, "data", "logs", "server.log"), 
    poll_interval=1.0
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.monitor = monitor_instance
    monitor_instance.start()
    yield
    await monitor_instance.stop()

def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.PROJECT_NAME,
        version=settings.VERSION,
        openapi_url=f"{settings.API_V1_STR}/openapi.json",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    # Middleware
    app.add_middleware(TimingMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Exception Handlers
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(Exception, global_exception_handler)

    # Routers
    app.include_router(health.router, tags=["health"])
    
    # Placeholder routers
    app.include_router(dashboard.router, prefix=f"{settings.API_V1_STR}/dashboard", tags=["dashboard"])
    app.include_router(incidents.router, prefix=f"{settings.API_V1_STR}/incidents", tags=["incidents"])
    app.include_router(notifications.router, prefix=f"{settings.API_V1_STR}/notifications", tags=["notifications"])
    app.include_router(mitre.router, prefix=f"{settings.API_V1_STR}/mitre", tags=["mitre"])
    app.include_router(threat_intel.router, prefix=f"{settings.API_V1_STR}/threat-intel", tags=["threat-intel"])
    app.include_router(investigation.router, prefix=f"{settings.API_V1_STR}/investigation", tags=["investigation"])
    app.include_router(live_monitoring.router, prefix=f"{settings.API_V1_STR}/live-monitoring", tags=["live-monitoring"])

    # Mount React frontend if it exists
    import sys
    if getattr(sys, 'frozen', False):
        base_dir = sys._MEIPASS
    else:
        base_dir = settings.LOGHAWK_DATA_DIR

    frontend_dist = os.path.join(base_dir, "frontend", "dist")
    if os.path.exists(frontend_dist):
        from fastapi.staticfiles import StaticFiles
        from fastapi.responses import FileResponse
        
        # Mount the assets directory specifically so it doesn't conflict with root
        app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")
        
        @app.get("/{full_path:path}", include_in_schema=False)
        async def serve_frontend(full_path: str):
            # If the path corresponds to a real file, serve it
            file_path = os.path.join(frontend_dist, full_path)
            if os.path.exists(file_path) and os.path.isfile(file_path):
                return FileResponse(file_path)
            # Otherwise serve index.html for client-side routing
            return FileResponse(os.path.join(frontend_dist, "index.html"))

    logger.info("FastAPI application initialized.")
    return app

app = create_app()
