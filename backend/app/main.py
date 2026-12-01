import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database.session import engine, SessionLocal, Base
from app.database.init_db import seed_database
from app.services.data_ingestion import run_all_ingestions

# API Routers
from app.api.auth import router as auth_router
from app.api.health import router as health_router
from app.api.dashboard import router as dashboard_router
from app.api.disasters import router as disasters_router
from app.api.predict import router as predict_router
from app.api.explain import router as explain_router
from app.api.resources import router as resources_router
from app.api.teams import router as teams_router
from app.api.alerts import router as alerts_router
from app.api.reports import router as reports_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("aegis.main")

async def background_telemetry_loop():
    """
    Periodically polls official telemetry feeds (USGS, Open-Meteo, IMD)
    in the background without blocking FastAPI request handling.
    """
    while True:
        try:
            logger.info("[AEGIS-AI Telemetry] Executing background telemetry ingestion...")
            db = SessionLocal()
            try:
                run_all_ingestions(db)
            finally:
                db.close()
        except Exception as e:
            logger.warning(f"[AEGIS-AI Telemetry] Background ingestion iteration encountered: {e}")
        # Sleep for 5 minutes between background polls
        await asyncio.sleep(300)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("[AEGIS-AI Server] Starting up AEGIS-AI National Disaster Management Server...")
    # Initialize DB & Seed Data
    db = SessionLocal()
    try:
        seed_database(db)
        # Run initial ingestion once on startup
        try:
            run_all_ingestions(db)
        except Exception as ie:
            logger.warning(f"Initial ingestion notice: {ie}")
    finally:
        db.close()

    # Start background ingestion task
    bg_task = asyncio.create_task(background_telemetry_loop())

    yield

    # Shutdown
    bg_task.cancel()
    logger.info("[AEGIS-AI Server] Shutting down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AEGIS-AI: Real-Time Disaster Response, ML Flood Severity Prediction, TreeSHAP Explainable AI & Dynamic Logistics Platform for India.",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all API endpoints under /api
api_prefix = settings.API_PREFIX

app.include_router(auth_router, prefix=api_prefix)
app.include_router(health_router, prefix=api_prefix)
app.include_router(dashboard_router, prefix=api_prefix)
app.include_router(disasters_router, prefix=api_prefix)
app.include_router(predict_router, prefix=api_prefix)
app.include_router(explain_router, prefix=api_prefix)
app.include_router(resources_router, prefix=api_prefix)
app.include_router(teams_router, prefix=api_prefix)
app.include_router(alerts_router, prefix=api_prefix)
app.include_router(reports_router, prefix=api_prefix)

@app.get("/")
def root():
    return {
        "system": settings.PROJECT_NAME,
        "status": "Operational",
        "documentation": "/docs",
        "api_prefix": api_prefix
    }

