import logging
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.database.models import ResourceInventory, EmergencyTeam, DisasterIncident, ResourceAllocation

logger = logging.getLogger("aegis.allocator")

# Hazard-specific baseline resource requirements per 10,000 population affected
HAZARD_RESOURCE_COEFFICIENTS = {
    "Flood": {
        "ambulances": 3,
        "medicalTeams": 2,
        "rescueTeams": 4,
        "foodSupplies": 500,
        "waterSupplies": 1000,
        "rescueEquipment": 8,
        "temporaryShelters": 25,
        "fireTrucks": 1
    },
    "Heavy Rainfall": {
        "ambulances": 2,
        "medicalTeams": 1,
        "rescueTeams": 3,
        "foodSupplies": 400,
        "waterSupplies": 800,
        "rescueEquipment": 6,
        "temporaryShelters": 20,
        "fireTrucks": 1
    },
    "Cyclone": {
        "ambulances": 4,
        "medicalTeams": 3,
        "rescueTeams": 4,
        "foodSupplies": 600,
        "waterSupplies": 1200,
        "rescueEquipment": 10,
        "temporaryShelters": 40,
        "fireTrucks": 2
    },
    "Earthquake": {
        "ambulances": 6,
        "medicalTeams": 4,
        "rescueTeams": 5,
        "foodSupplies": 400,
        "waterSupplies": 700,
        "rescueEquipment": 12,
        "temporaryShelters": 35,
        "fireTrucks": 3
    },
    "Landslide": {
        "ambulances": 3,
        "medicalTeams": 2,
        "rescueTeams": 4,
        "foodSupplies": 300,
        "waterSupplies": 500,
        "rescueEquipment": 8,
        "temporaryShelters": 15,
        "fireTrucks": 1
    }
}

SEVERITY_MULTIPLIERS = {
    "Critical": 2.2,
    "High": 1.5,
    "Medium": 1.0,
    "Low": 0.5
}

def generate_allocation_recommendations(
    db: Session,
    disaster_id: str,
    hazard_type: str,
    severity: str,
    people_affected: int,
    location: str
) -> Dict[str, Any]:
    """
    Evaluates incident telemetry against operational inventory and specialized team capacity
    to formulate evidence-based allocation proposals.
    """
    coeffs = HAZARD_RESOURCE_COEFFICIENTS.get(hazard_type, HAZARD_RESOURCE_COEFFICIENTS["Flood"])
    multiplier = SEVERITY_MULTIPLIERS.get(severity, 1.0)
    pop_scale = max(1.0, people_affected / 10000.0)
    
    # Fetch current inventory from database
    inventory_items = db.query(ResourceInventory).all()
    inventory_map = {item.key: item for item in inventory_items}
    
    recommended_resources = []
    eligibility_notes = []
    
    for res_key, base_qty in coeffs.items():
        inv = inventory_map.get(res_key)
        if not inv:
            continue
            
        available = max(0, inv.total - inv.allocated)
        suggested = int(round(base_qty * multiplier * min(pop_scale, 8.0)))
        
        # Hard constraint check
        if suggested > available:
            eligibility_notes.append(
                f"Deficit warning for {inv.name}: Proposed {suggested} units exceeds verified available stock ({available} {inv.unit}). Clamped to available."
            )
            suggested = available
            
        if suggested > 0:
            recommended_resources.append({
                "resource_key": res_key,
                "resource_name": inv.name,
                "suggested_quantity": suggested,
                "available_quantity": available,
                "unit": inv.unit,
                "reason": f"Baseline for {severity} {hazard_type} with ~{people_affected:,} exposed population"
            })
            
    # Emergency Team Matching
    # Rank available teams based on specialization match and distance/readiness
    available_teams = db.query(EmergencyTeam).filter(EmergencyTeam.status == "Available").all()
    
    target_specializations = []
    if hazard_type in ["Flood", "Heavy Rainfall"]:
        target_specializations = ["Search & Rescue", "Medical Corps", "Technical & Aerial"]
    elif hazard_type == "Earthquake":
        target_specializations = ["Search & Rescue", "Medical Corps", "Fire & Rescue"]
    elif hazard_type == "Cyclone":
        target_specializations = ["Logistics", "Shelter & Sanitation", "Search & Rescue"]
    else:
        target_specializations = ["Search & Rescue", "Medical Corps"]
        
    recommended_teams = []
    for team in available_teams:
        score = 50
        if team.type in target_specializations:
            score += 35
        if team.equipment_readiness == "Full Readiness":
            score += 15
        recommended_teams.append({
            "id": team.id,
            "name": team.name,
            "type": team.type,
            "leader": team.leader,
            "members": team.members_count,
            "matchScore": score,
            "suitability": "Highly Recommended" if score >= 85 else "Compatible",
            "currentLocation": team.assigned_location
        })
        
    recommended_teams.sort(key=lambda t: t["matchScore"], reverse=True)
    
    return {
        "disaster_id": disaster_id,
        "severity": severity,
        "recommendations": recommended_resources,
        "recommended_teams": recommended_teams[:4],
        "eligibility_notes": eligibility_notes
    }

