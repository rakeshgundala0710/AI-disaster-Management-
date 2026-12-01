from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import DisasterIncident, ActivityTimeline, AuditLog
from app.schemas.schemas import DisasterCreate, DisasterUpdate

router = APIRouter(prefix="/disasters", tags=["Disaster Incidents"])

def serialize_disaster(d: DisasterIncident) -> dict:
    return {
        "id": d.id,
        "title": d.title,
        "type": d.hazard_type,
        "severity": d.severity,
        "riskScore": d.risk_score,
        "location": d.location,
        "region": d.region or "National",
        "coordinates": [d.latitude, d.longitude],
        "latitude": d.latitude,
        "longitude": d.longitude,
        "peopleAffected": d.people_affected,
        "magnitude": d.magnitude,
        "rainfallLevel": d.rainfall_level,
        "windSpeed": d.wind_speed,
        "populationDensity": d.population_density,
        "infrastructureDamage": d.infrastructure_damage,
        "status": d.status,
        "description": d.description,
        "recommendedActions": d.recommended_actions or [],
        "allocatedResources": d.allocated_resources or {},
        "isSimulated": d.is_simulated,
        "source": d.source,
        "sourceUrl": d.source_url,
        "reportedAt": d.created_at.isoformat() if d.created_at else datetime.utcnow().isoformat(),
        "updatedAt": d.updated_at.isoformat() if d.updated_at else None
    }

@router.get("")
def list_disasters(
    hazard_type: Optional[str] = Query(None, alias="type"),
    severity: Optional[str] = None,
    region: Optional[str] = None,
    search: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(DisasterIncident)

    if hazard_type and hazard_type.lower() != "all":
        query = query.filter(DisasterIncident.hazard_type.ilike(hazard_type))
    if severity and severity.lower() != "all":
        query = query.filter(DisasterIncident.severity.ilike(severity))
    if region and region.lower() != "all":
        query = query.filter(DisasterIncident.region.ilike(f"%{region}%"))
    if status and status.lower() != "all":
        query = query.filter(DisasterIncident.status == status)
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            DisasterIncident.title.ilike(search_filter) |
            DisasterIncident.location.ilike(search_filter) |
            DisasterIncident.id.ilike(search_filter)
        )

    disasters = query.order_by(DisasterIncident.created_at.desc()).all()
    return [serialize_disaster(d) for d in disasters]

@router.get("/{id}")
def get_disaster(id: str, db: Session = Depends(get_db)):
    d = db.query(DisasterIncident).filter(DisasterIncident.id == id).first()
    if not d:
        raise HTTPException(status_code=404, detail=f"Disaster incident {id} not found")
    return serialize_disaster(d)

@router.post("")
def create_disaster(payload: DisasterCreate, db: Session = Depends(get_db)):
    # Validate coordinate bounds for India
    if not (5.0 <= payload.latitude <= 40.0 and 65.0 <= payload.longitude <= 100.0):
        # Allow but log note
        pass

    new_id = f"DIS-2026-{db.query(DisasterIncident).count() + 101}"
    
    incident = DisasterIncident(
        id=new_id,
        title=payload.title,
        hazard_type=payload.hazard_type,
        severity=payload.severity,
        risk_score=payload.risk_score or 50,
        location=payload.location,
        region=payload.region or "National",
        latitude=payload.latitude,
        longitude=payload.longitude,
        people_affected=payload.people_affected or 0,
        magnitude=payload.magnitude or 0.0,
        rainfall_level=payload.rainfall_level or 0.0,
        wind_speed=payload.wind_speed or 0.0,
        population_density=payload.population_density or 400.0,
        infrastructure_damage=payload.infrastructure_damage or 20.0,
        status=payload.status or "Active",
        description=payload.description or "",
        recommended_actions=payload.recommended_actions or [],
        allocated_resources=payload.allocated_resources or {},
        is_simulated=payload.is_simulated or False,
        source=payload.source or "National Emergency Operations Centre",
        source_url=payload.source_url
    )
    db.add(incident)

    # Timeline entry
    tl = ActivityTimeline(
        time=datetime.utcnow().strftime("%H:%M IST"),
        title=f"New Incident Logged: {payload.title}",
        desc=f"{payload.hazard_type} in {payload.location} classified as {payload.severity} severity.",
        event_type="critical" if payload.severity == "Critical" else "warning"
    )
    db.add(tl)

    audit = AuditLog(
        action="CREATE_INCIDENT",
        entity_type="DisasterIncident",
        entity_id=new_id,
        operator="Command Console",
        details={"title": payload.title, "hazard_type": payload.hazard_type, "severity": payload.severity}
    )
    db.add(audit)

    db.commit()
    db.refresh(incident)
    return serialize_disaster(incident)

@router.patch("/{id}")
def update_disaster(id: str, updates: DisasterUpdate, db: Session = Depends(get_db)):
    d = db.query(DisasterIncident).filter(DisasterIncident.id == id).first()
    if not d:
        raise HTTPException(status_code=404, detail=f"Incident {id} not found")

    if updates.title is not None:
        d.title = updates.title
    if updates.severity is not None:
        d.severity = updates.severity
    if updates.status is not None:
        d.status = updates.status
    if updates.people_affected is not None:
        d.people_affected = updates.people_affected
    if updates.infrastructure_damage is not None:
        d.infrastructure_damage = updates.infrastructure_damage
    if updates.recommended_actions is not None:
        d.recommended_actions = updates.recommended_actions
    if updates.allocated_resources is not None:
        d.allocated_resources = updates.allocated_resources

    d.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(d)
    return serialize_disaster(d)

