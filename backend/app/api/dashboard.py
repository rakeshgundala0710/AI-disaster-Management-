from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import (
    DisasterIncident,
    ResourceInventory,
    EmergencyTeam,
    BroadcastAlert,
    ActivityTimeline,
    DataSourceHealth
)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary")
def get_dashboard_summary(db: Session = Depends(get_db)):
    disasters = db.query(DisasterIncident).all()
    resources = db.query(ResourceInventory).all()
    teams = db.query(EmergencyTeam).all()
    alerts = db.query(BroadcastAlert).order_by(BroadcastAlert.created_at.desc()).limit(10).all()
    timeline = db.query(ActivityTimeline).order_by(ActivityTimeline.created_at.desc()).limit(8).all()
    sources = db.query(DataSourceHealth).all()

    # Calculations
    active_disasters = [d for d in disasters if d.status == "Active"]
    critical_disasters = [d for d in disasters if d.severity == "Critical"]
    high_disasters = [d for d in disasters if d.severity == "High"]
    medium_disasters = [d for d in disasters if d.severity == "Medium"]
    low_disasters = [d for d in disasters if d.severity == "Low"]

    total_people_affected = sum(d.people_affected or 0 for d in disasters)

    total_resources = sum(r.total for r in resources)
    allocated_resources = sum(r.allocated for r in resources)
    available_resources = max(0, total_resources - allocated_resources)
    overall_utilization = round((allocated_resources / total_resources * 100), 1) if total_resources > 0 else 0

    deployed_teams = [t for t in teams if t.status == "Deployed"]
    available_teams = [t for t in teams if t.status == "Available"]
    standby_teams = [t for t in teams if t.status in ["On Standby", "Rest / Standby"]]

    # Severity distribution chart data
    severity_distribution = [
        {"name": "Critical", "value": len(critical_disasters), "color": "#EF4444"},
        {"name": "High", "value": len(high_disasters), "color": "#F97316"},
        {"name": "Medium", "value": len(medium_disasters), "color": "#F59E0B"},
        {"name": "Low", "value": len(low_disasters), "color": "#10B981"}
    ]

    # Resource Utilization chart data
    resource_utilization_data = [
        {
            "category": r.name.split()[0] if len(r.name.split()) > 0 else r.key,
            "allocated": r.allocated,
            "available": max(0, r.total - r.allocated),
            "total": r.total,
            "percentage": round((r.allocated / r.total) * 100) if r.total > 0 else 0
        }
        for r in resources
    ]

    # Regional Statistics calculation
    regions = {}
    for d in disasters:
        reg = d.region or "Other"
        if reg not in regions:
            regions[reg] = {"region": reg, "incidents": 0, "critical": 0, "peopleAffected": 0}
        regions[reg]["incidents"] += 1
        if d.severity == "Critical":
            regions[reg]["critical"] += 1
        regions[reg]["peopleAffected"] += (d.people_affected or 0)

    regional_stats = list(regions.values())

    return {
        "stats": {
            "totalActiveDisasters": len(active_disasters),
            "criticalDisasters": len(critical_disasters),
            "highDisasters": len(high_disasters),
            "totalPeopleAffected": total_people_affected,
            "totalResourceUnits": total_resources,
            "allocatedResourceUnits": allocated_resources,
            "availableResourceUnits": available_resources,
            "overallUtilization": int(round(overall_utilization)),
            "activeEmergencyTeams": len(deployed_teams),
            "availableTeams": len(available_teams),
            "standbyTeams": len(standby_teams),
            "totalTeams": len(teams),
            "severityCounts": {
                "Critical": len(critical_disasters),
                "High": len(high_disasters),
                "Medium": len(medium_disasters),
                "Low": len(low_disasters)
            },
            "severityDistributionData": severity_distribution
        },
        "resourceUtilizationData": resource_utilization_data,
        "regionalStats": regional_stats,
        "recentAlerts": [
            {
                "id": a.id,
                "title": a.title,
                "message": a.message,
                "severity": a.severity,
                "hazard_type": a.hazard_type,
                "targetArea": a.target_area,
                "source": a.source,
                "channels": a.channels,
                "acknowledged": a.acknowledged,
                "acknowledged_by": a.acknowledged_by,
                "verified": a.verified,
                "timestamp": a.created_at.isoformat()
            }
            for a in alerts
        ],
        "timeline": [
            {
                "time": t.time,
                "title": t.title,
                "desc": t.desc,
                "type": t.event_type
            }
            for t in timeline
        ],
        "dataSourceHealth": [
            {
                "source": s.source_name,
                "status": s.status,
                "lastSuccess": s.last_successful_retrieval.isoformat() if s.last_successful_retrieval else None,
                "isStale": s.is_stale
            }
            for s in sources
        ],
        "lastTelemetryRefresh": datetime.utcnow().isoformat()
    }

