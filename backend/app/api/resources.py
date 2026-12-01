from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import (
    ResourceInventory,
    ResourceAllocation,
    DisasterIncident,
    ActivityTimeline,
    AuditLog
)
from app.schemas.schemas import (
    AllocationCreate,
    AllocationStatusUpdate,
    RecommendationRequest,
    RecommendationResponse
)
from app.services.resource_allocator import generate_allocation_recommendations

router = APIRouter(prefix="/resources", tags=["Resource Management"])

def serialize_allocation(a: ResourceAllocation) -> dict:
    return {
        "id": a.id,
        "disasterId": a.disaster_id,
        "disasterTitle": a.disaster_title,
        "resourceCategory": a.resource_key,
        "resourceName": a.resource_name,
        "quantity": a.quantity,
        "destination": a.destination,
        "priority": a.priority,
        "status": a.status,
        "requestedBy": a.requested_by,
        "approvedBy": a.approved_by,
        "allocatedAt": a.created_at.isoformat() if a.created_at else datetime.utcnow().isoformat(),
        "eta": a.eta,
        "rejectionReason": a.rejection_reason
    }

@router.get("")
def get_resource_inventory(db: Session = Depends(get_db)):
    items = db.query(ResourceInventory).all()
    # Format both as dict keyed by key (matching frontend DisasterContext) and as list
    inv_map = {}
    for item in items:
        inv_map[item.key] = {
            "name": item.name,
            "category": item.category,
            "total": item.total,
            "allocated": item.allocated,
            "unit": item.unit,
            "location": item.location,
            "operational_status": item.operational_status,
            "lastVerified": item.last_verified.isoformat() if item.last_verified else None
        }
    return inv_map

@router.get("/allocations")
def get_allocations(db: Session = Depends(get_db)):
    allocs = db.query(ResourceAllocation).order_by(ResourceAllocation.created_at.desc()).all()
    return [serialize_allocation(a) for a in allocs]

@router.post("/allocate")
def allocate_resource(payload: AllocationCreate, db: Session = Depends(get_db)):
    inv = db.query(ResourceInventory).filter(ResourceInventory.key == payload.resource_key).first()
    if not inv:
        raise HTTPException(status_code=404, detail=f"Resource category '{payload.resource_key}' not found.")

    available = inv.total - inv.allocated
    if payload.quantity <= 0:
        raise HTTPException(status_code=400, detail="Invalid quantity specified.")
    if payload.quantity > available:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient inventory! Only {available} {inv.unit} currently available in central stockpile."
        )

    # Deduct stock
    inv.allocated += payload.quantity

    alloc_id = f"ALLOC-{db.query(ResourceAllocation).count() + 8801}"
    alloc = ResourceAllocation(
        id=alloc_id,
        disaster_id=payload.disaster_id,
        disaster_title=payload.disaster_title or "General Emergency Zone",
        resource_key=payload.resource_key,
        resource_name=inv.name,
        quantity=payload.quantity,
        destination=payload.destination or "Forward Sector Base",
        priority=payload.priority or "High",
        status="Pending",
        requested_by=payload.requested_by or "District Command Post",
        eta="35 mins"
    )
    db.add(alloc)

    # Activity timeline
    tl = ActivityTimeline(
        time=datetime.utcnow().strftime("%H:%M IST"),
        title=f"Resource Mobilized: {payload.quantity} {inv.name}",
        desc=f"Allocated to {alloc.disaster_title} [Priority: {payload.priority}]",
        event_type="info"
    )
    db.add(tl)

    # Audit log
    audit = AuditLog(
        action="ALLOCATE_RESOURCE",
        entity_type="ResourceAllocation",
        entity_id=alloc_id,
        operator=payload.requested_by or "Operator",
        details={
            "resource": inv.name,
            "quantity": payload.quantity,
            "destination": alloc.destination
        }
    )
    db.add(audit)

    db.commit()
    db.refresh(alloc)
    return {"success": True, "allocation": serialize_allocation(alloc)}

@router.patch("/allocations/{id}")
def update_allocation_status(id: str, updates: AllocationStatusUpdate, db: Session = Depends(get_db)):
    alloc = db.query(ResourceAllocation).filter(ResourceAllocation.id == id).first()
    if not alloc:
        raise HTTPException(status_code=404, detail=f"Allocation record {id} not found")

    old_status = alloc.status
    new_status = updates.status

    # If transitioning to Released or Rejected, return allocated inventory to available pool
    if new_status in ["Released", "Rejected"] and old_status not in ["Released", "Rejected"]:
        inv = db.query(ResourceInventory).filter(ResourceInventory.key == alloc.resource_key).first()
        if inv:
            inv.allocated = max(0, inv.allocated - alloc.quantity)

    alloc.status = new_status
    if updates.approved_by:
        alloc.approved_by = updates.approved_by
    if updates.rejection_reason:
        alloc.rejection_reason = updates.rejection_reason

    if new_status == "Completed" or new_status == "Delivered":
        alloc.eta = "Delivered"
    elif new_status == "Dispatched":
        alloc.eta = "En Route"

    alloc.updated_at = datetime.utcnow()

    audit = AuditLog(
        action=f"ALLOCATION_STATUS_{new_status.upper()}",
        entity_type="ResourceAllocation",
        entity_id=id,
        operator=updates.approved_by or "Commander Srinivas K",
        details={"previous_status": old_status, "new_status": new_status}
    )
    db.add(audit)

    db.commit()
    db.refresh(alloc)
    return serialize_allocation(alloc)

@router.post("/recommend", response_model=RecommendationResponse)
def get_recommendations(req: RecommendationRequest, db: Session = Depends(get_db)):
    return generate_allocation_recommendations(
        db=db,
        disaster_id=req.disaster_id,
        hazard_type=req.hazard_type,
        severity=req.severity,
        people_affected=req.people_affected,
        location=req.location
    )

