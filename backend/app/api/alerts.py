from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import BroadcastAlert, ActivityTimeline, AuditLog
from app.schemas.schemas import AlertCreate
from app.services.notification_service import dispatch_alert_broadcast

router = APIRouter(prefix="/alerts", tags=["Broadcast Alerts"])

def serialize_alert(a: BroadcastAlert) -> dict:
    return {
        "id": a.id,
        "title": a.title,
        "message": a.message,
        "severity": a.severity,
        "hazard_type": a.hazard_type,
        "targetArea": a.target_area,
        "source": a.source,
        "channels": a.channels or ["SMS", "Digital Grid"],
        "acknowledged": a.acknowledged,
        "acknowledged_by": a.acknowledged_by,
        "verified": a.verified,
        "timestamp": a.created_at.isoformat() if a.created_at else datetime.utcnow().isoformat(),
        "expiresAt": a.expires_at.isoformat() if a.expires_at else None
    }

@router.get("")
def list_alerts(
    severity: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(BroadcastAlert)
    if severity and severity.lower() != "all":
        query = query.filter(BroadcastAlert.severity == severity)
    if status == "Unacknowledged":
        query = query.filter(BroadcastAlert.acknowledged == False)
    elif status == "Acknowledged":
        query = query.filter(BroadcastAlert.acknowledged == True)
    if search:
        s = f"%{search}%"
        query = query.filter(
            BroadcastAlert.title.ilike(s) |
            BroadcastAlert.message.ilike(s) |
            BroadcastAlert.source.ilike(s)
        )
    alerts = query.order_by(BroadcastAlert.created_at.desc()).all()
    return [serialize_alert(a) for a in alerts]

@router.post("")
def create_alert(payload: AlertCreate, db: Session = Depends(get_db)):
    new_id = f"ALT-{db.query(BroadcastAlert).count() + 904}"

    alert = BroadcastAlert(
        id=new_id,
        title=payload.title,
        message=payload.message,
        severity=payload.severity,
        hazard_type=payload.hazard_type or "Flood",
        target_area=payload.target_area or "National Public Grid",
        source=payload.source or "National Disaster Management Command",
        channels=payload.channels or ["SMS", "Sirens", "Digital Grid"],
        acknowledged=False,
        verified=True,
        expires_at=payload.expires_at
    )
    db.add(alert)

    # Timeline entry
    tl = ActivityTimeline(
        time=datetime.utcnow().strftime("%H:%M IST"),
        title=f"Broadcast Alert Issued: {payload.title}",
        desc=f"Severity: {payload.severity} | Target: {payload.target_area}",
        event_type="critical" if payload.severity == "Critical" else "warning"
    )
    db.add(tl)

    db.commit()
    db.refresh(alert)
    return serialize_alert(alert)

@router.post("/{id}/acknowledge")
def acknowledge_alert(id: str, operator: Optional[str] = "Commander Srinivas K", db: Session = Depends(get_db)):
    alert = db.query(BroadcastAlert).filter(BroadcastAlert.id == id).first()
    if not alert:
        raise HTTPException(status_code=404, detail=f"Alert {id} not found")

    alert.acknowledged = True
    alert.acknowledged_by = operator

    audit = AuditLog(
        action="ACKNOWLEDGE_ALERT",
        entity_type="BroadcastAlert",
        entity_id=id,
        operator=operator,
        details={"acknowledged": True}
    )
    db.add(audit)

    db.commit()
    db.refresh(alert)
    return serialize_alert(alert)

@router.post("/{id}/broadcast")
def trigger_broadcast(id: str, operator: Optional[str] = "Command Console", db: Session = Depends(get_db)):
    return dispatch_alert_broadcast(db, id, operator)

