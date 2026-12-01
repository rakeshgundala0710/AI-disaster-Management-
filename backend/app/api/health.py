from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import DataSourceHealth
from app.schemas.schemas import DataSourceHealthOut
from app.config import settings

router = APIRouter(prefix="/health", tags=["Health & Status"])

@router.get("")
def get_system_health():
    return {
        "status": "operational",
        "system": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.APP_ENV,
        "timestamp": datetime.utcnow().isoformat(),
        "telemetry_stream": "ONLINE"
    }

@router.get("/sources", response_model=list[DataSourceHealthOut])
def get_data_sources_health(db: Session = Depends(get_db)):
    sources = db.query(DataSourceHealth).all()
    results = []
    now = datetime.utcnow()
    
    for s in sources:
        # Check staleness: if last success was longer than 3x the update frequency, flag stale
        is_stale = False
        if s.last_successful_retrieval:
            diff_mins = (now - s.last_successful_retrieval).total_seconds() / 60.0
            if diff_mins > (s.update_frequency_mins * 3):
                is_stale = True
        else:
            is_stale = True
            
        results.append(DataSourceHealthOut(
            source_name=s.source_name,
            display_title=s.display_title,
            endpoint_url=s.endpoint_url,
            last_successful_retrieval=s.last_successful_retrieval.isoformat() if s.last_successful_retrieval else None,
            last_attempted_retrieval=s.last_attempted_retrieval.isoformat() if s.last_attempted_retrieval else now.isoformat(),
            status="Stale" if is_stale else s.status,
            last_error=s.last_error,
            update_frequency_mins=s.update_frequency_mins,
            is_stale=is_stale,
            record_count=s.record_count or 0
        ))
    return results

