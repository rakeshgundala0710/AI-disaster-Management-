from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import EmergencyTeam, AuditLog
from app.schemas.schemas import TeamCreate, TeamUpdate

router = APIRouter(prefix="/teams", tags=["Emergency Teams"])

def serialize_team(t: EmergencyTeam) -> dict:
    return {
        "id": t.id,
        "name": t.name,
        "type": t.type,
        "specialization": t.specialization,
        "members": t.members_count,
        "leader": t.leader,
        "contact": t.contact,
        "status": t.status,
        "assignedLocation": t.assigned_location,
        "assignedDisasterId": t.assigned_disaster_id,
        "equipmentReadiness": t.equipment_readiness,
        "capacity": t.capacity,
        "lastCheckIn": "Just now" if (datetime.utcnow() - t.last_check_in).total_seconds() < 120 else t.last_check_in.strftime("%d %b, %H:%M IST")
    }

@router.get("")
def list_teams(
    type_filter: Optional[str] = Query(None, alias="type"),
    status_filter: Optional[str] = Query(None, alias="status"),
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(EmergencyTeam)
    if type_filter and type_filter.lower() != "all":
        query = query.filter(EmergencyTeam.type == type_filter)
    if status_filter and status_filter.lower() != "all":
        query = query.filter(EmergencyTeam.status == status_filter)
    if search:
        s = f"%{search}%"
        query = query.filter(
            EmergencyTeam.name.ilike(s) |
            EmergencyTeam.leader.ilike(s) |
            EmergencyTeam.assigned_location.ilike(s) |
            EmergencyTeam.id.ilike(s)
        )
    teams = query.all()
    return [serialize_team(t) for t in teams]

@router.post("")
def create_team(payload: TeamCreate, db: Session = Depends(get_db)):
    code = (payload.type or "RESP")[:4].upper().replace(" ", "")
    new_id = f"TEAM-{code}-{db.query(EmergencyTeam).count() + 11}"

    team = EmergencyTeam(
        id=new_id,
        name=payload.name,
        type=payload.type,
        specialization=payload.specialization or "Rapid Tactical Response",
        members_count=payload.members_count or 10,
        leader=payload.leader,
        contact=payload.contact or "+91-11-2345-0000",
        status=payload.status or "Available",
        assigned_location=payload.assigned_location or "Regional Command Base",
        assigned_disaster_id=payload.assigned_disaster_id,
        equipment_readiness=payload.equipment_readiness or "Full Readiness",
        capacity=payload.capacity or 50
    )
    db.add(team)

    audit = AuditLog(
        action="CREATE_TEAM",
        entity_type="EmergencyTeam",
        entity_id=new_id,
        operator="Command Controller",
        details={"name": payload.name, "type": payload.type}
    )
    db.add(audit)

    db.commit()
    db.refresh(team)
    return serialize_team(team)

@router.patch("/{id}")
def update_team(id: str, updates: TeamUpdate, db: Session = Depends(get_db)):
    t = db.query(EmergencyTeam).filter(EmergencyTeam.id == id).first()
    if not t:
        raise HTTPException(status_code=404, detail=f"Team {id} not found")

    if updates.name is not None:
        t.name = updates.name
    if updates.status is not None:
        t.status = updates.status
    if updates.leader is not None:
        t.leader = updates.leader
    if updates.contact is not None:
        t.contact = updates.contact
    if updates.assigned_location is not None:
        t.assigned_location = updates.assigned_location
    if updates.assigned_disaster_id is not None:
        t.assigned_disaster_id = updates.assigned_disaster_id
    if updates.equipment_readiness is not None:
        t.equipment_readiness = updates.equipment_readiness
    if updates.members_count is not None:
        t.members_count = updates.members_count

    t.last_check_in = datetime.utcnow()
    t.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(t)
    return serialize_team(t)

@router.delete("/{id}")
def delete_team(id: str, db: Session = Depends(get_db)):
    t = db.query(EmergencyTeam).filter(EmergencyTeam.id == id).first()
    if not t:
        raise HTTPException(status_code=404, detail=f"Team {id} not found")

    # Audit before removing
    audit = AuditLog(
        action="DEACTIVATE_TEAM",
        entity_type="EmergencyTeam",
        entity_id=id,
        operator="Command Controller",
        details={"team_name": t.name}
    )
    db.add(audit)
    db.delete(t)
    db.commit()
    return {"success": True, "message": f"Team {id} deactivated."}

