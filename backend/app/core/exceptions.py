from fastapi import Request
from fastapi.responses import JSONResponse
from backend.app.core.logging import logger

async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global error occurred: {exc}")
    return JSONResponse(
        status_code=500,
        content={"message": "Internal server error", "success": False}
    )

async def http_exception_handler(request: Request, exc: Exception):
    logger.error(f"HTTP error occurred: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"message": exc.detail, "success": False}
    )

async def validation_exception_handler(request: Request, exc: Exception):
    logger.error(f"Validation error occurred: {exc}")
    return JSONResponse(
        status_code=422,
        content={"message": "Validation error", "success": False, "details": exc.errors()}
    )
