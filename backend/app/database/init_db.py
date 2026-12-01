import hashlib
from datetime import datetime
from sqlalchemy.orm import Session
from app.database.session import Base, engine, SessionLocal
from app.database.models import (
    User,
    DisasterIncident,
    ResourceInventory,
    ResourceAllocation,
    EmergencyTeam,
    BroadcastAlert,
    ActivityTimeline,
    DataSourceHealth
)

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def seed_database(db: Session):
    Base.metadata.create_all(bind=engine)

    # 1. Seed User
    existing_user = db.query(User).filter(User.email == "commander@emergency.gov.in").first()
    if not existing_user:
        commander = User(
            id="USR-8821",
            email="commander@emergency.gov.in",
            hashed_password=hash_password("admin123"),
            name="Commander Srinivas K",
            role="National Incident Controller",
            department="Disaster Management & Rapid Response Command",
            badge_id="NIC-INDIA-01",
            security_clearance="Level 5 (Unrestricted)",
            is_active=True
        )
        db.add(commander)

    # 2. Seed Resources
    resource_seeds = [
        {"key": "ambulances", "name": "Advanced Life Support Ambulances", "category": "Medical Transport", "total": 120, "allocated": 86, "unit": "vehicles", "location": "Sector Command Hubs", "operational_status": "Operational"},
        {"key": "medicalTeams", "name": "Trauma & Emergency Surgical Teams", "category": "Clinical Personnel", "total": 60, "allocated": 48, "unit": "teams (10 pax)", "location": "Field Mobile Hospitals", "operational_status": "Operational"},
        {"key": "rescueTeams", "name": "NDRF & Special Tactical Rescue Units", "category": "Search & Rescue", "total": 85, "allocated": 75, "unit": "companies", "location": "Forward Tactical Staging", "operational_status": "Operational"},
        {"key": "fireTrucks", "name": "Heavy Industrial & Hazmat Fire Engines", "category": "Fire Suppression", "total": 45, "allocated": 39, "unit": "fire tenders", "location": "Municipal Depots", "operational_status": "Operational"},
        {"key": "foodSupplies", "name": "Emergency Standardized Food Pods", "category": "Civilian Subsistence", "total": 35000, "allocated": 17200, "unit": "ration kits", "location": "Strategic Reserve Warehouses", "operational_status": "Operational"},
        {"key": "waterSupplies", "name": "Potable Water Purification Pods", "category": "Hydration Support", "total": 50000, "allocated": 27500, "unit": "liters", "location": "Forward Distribution Depots", "operational_status": "Operational"},
        {"key": "rescueEquipment", "name": "Inflatable Zodiac Boats & Sonar Scanners", "category": "Tactical Gear", "total": 240, "allocated": 178, "unit": "kits", "location": "Amphibious Logistics Depots", "operational_status": "Operational"},
        {"key": "temporaryShelters", "name": "Rapid Geodesic Tents & Bedding Units", "category": "Housing & Camp", "total": 1200, "allocated": 930, "unit": "shelter units", "location": "Disaster Relief Camps", "operational_status": "Operational"}
    ]

    for r in resource_seeds:
        if not db.query(ResourceInventory).filter(ResourceInventory.key == r["key"]).first():
            db.add(ResourceInventory(
                id=f"RES-{r['key'].upper()}",
                key=r["key"],
                name=r["name"],
                category=r["category"],
                total=r["total"],
                allocated=r["allocated"],
                unit=r["unit"],
                location=r["location"],
                operational_status=r["operational_status"]
            ))

    # 3. Seed Initial Disasters (NO WILDFIRE, includes Floods, Heavy Rainfall, Cyclones, Earthquakes, Landslides)
    disaster_seeds = [
        {
            "id": "DIS-2026-001",
            "title": "Coastal Super Cyclone 'Varun'",
            "hazard_type": "Cyclone",
            "severity": "Critical",
            "risk_score": 94,
            "location": "Bay Coastal Sector, Odisha",
            "region": "East Zone",
            "latitude": 19.8135,
            "longitude": 85.8312,
            "people_affected": 450000,
            "magnitude": 4.8,
            "rainfall_level": 320.0,
            "wind_speed": 185.0,
            "population_density": 720.0,
            "infrastructure_damage": 88.0,
            "status": "Active",
            "description": "Extremely severe cyclonic storm making landfall with wind gusts up to 210 km/h and catastrophic storm surges.",
            "recommended_actions": [
                "Immediate evacuation of 12 coastal taluks",
                "Deploy 45 NDRF flood response boats",
                "Stage 500 MT emergency food & water pods",
                "Cut electrical grid in sector 4 to prevent electrocution"
            ],
            "allocated_resources": {"ambulances": 40, "medicalTeams": 18, "rescueTeams": 25, "fireTrucks": 15, "foodSupplies": 8500, "waterSupplies": 12000, "rescueEquipment": 70, "temporaryShelters": 450},
            "source": "India Meteorological Department (IMD)",
            "source_url": "https://mausam.imd.gov.in"
        },
        {
            "id": "DIS-2026-002",
            "title": "Chamoli Flash Flood & Dam Overflow",
            "hazard_type": "Flood",
            "severity": "Critical",
            "risk_score": 91,
            "location": "Alaknanda Basin, Uttarakhand",
            "region": "North Zone",
            "latitude": 30.5539,
            "longitude": 79.5660,
            "people_affected": 85000,
            "magnitude": 0.0,
            "rainfall_level": 290.0,
            "wind_speed": 45.0,
            "population_density": 310.0,
            "infrastructure_damage": 82.0,
            "status": "Active",
            "description": "Glacial lake outburst triggered sudden flash floods washing away two arterial bridges and inundating 14 riverside settlements.",
            "recommended_actions": [
                "Aerial winch rescue for cut-off hamlets",
                "Deploy satellite water level sensors",
                "Dispatch mountain rescue teams with inflatable rafts"
            ],
            "allocated_resources": {"ambulances": 15, "medicalTeams": 12, "rescueTeams": 20, "fireTrucks": 6, "foodSupplies": 4000, "waterSupplies": 6000, "rescueEquipment": 45, "temporaryShelters": 220},
            "source": "Central Water Commission (CWC)",
            "source_url": "https://cwc.gov.in"
        },
        {
            "id": "DIS-2026-003",
            "title": "Faultline Tremor Mw 6.4",
            "hazard_type": "Earthquake",
            "severity": "High",
            "risk_score": 78,
            "location": "Bhuj Industrial District, Gujarat",
            "region": "West Zone",
            "latitude": 23.2420,
            "longitude": 69.6669,
            "people_affected": 120000,
            "magnitude": 6.4,
            "rainfall_level": 0.0,
            "wind_speed": 18.0,
            "population_density": 580.0,
            "infrastructure_damage": 64.0,
            "status": "Active",
            "description": "Shallow seismic event with focal depth of 12km; multiple residential collapses reported in older municipal sectors.",
            "recommended_actions": [
                "Acoustic life-detector deployment in collapsed structures",
                "Mobile trauma field hospital setup",
                "Gas pipeline isolation inspection"
            ],
            "allocated_resources": {"ambulances": 25, "medicalTeams": 14, "rescueTeams": 16, "fireTrucks": 18, "foodSupplies": 3500, "waterSupplies": 5000, "rescueEquipment": 38, "temporaryShelters": 180},
            "source": "USGS / National Center for Seismology",
            "source_url": "https://earthquake.usgs.gov"
        },
        {
            "id": "DIS-2026-004",
            "title": "Wayanad Slope Collapse & Mudflow",
            "hazard_type": "Landslide",
            "severity": "High",
            "risk_score": 72,
            "location": "Meppadi Tea Plantations, Wayanad, Kerala",
            "region": "South Zone",
            "latitude": 11.6854,
            "longitude": 76.1320,
            "people_affected": 18000,
            "magnitude": 0.0,
            "rainfall_level": 340.0,
            "wind_speed": 35.0,
            "population_density": 380.0,
            "infrastructure_damage": 71.0,
            "status": "Active",
            "description": "Massive debris flow triggered by 340mm monsoon deluge; 3 hamlets cut off from road network.",
            "recommended_actions": [
                "Heavy earthmoving excavators deployment",
                "Establish Bailey bridge at Chooralmala point",
                "Ground-penetrating radar survivor search"
            ],
            "allocated_resources": {"ambulances": 12, "medicalTeams": 8, "rescueTeams": 14, "fireTrucks": 4, "foodSupplies": 2200, "waterSupplies": 3500, "rescueEquipment": 25, "temporaryShelters": 120},
            "source": "Kerala State Disaster Management Authority",
            "source_url": "https://sdma.kerala.gov.in"
        },
        {
            "id": "DIS-2026-005",
            "title": "Heavy Rainfall & Flash Surge Alert",
            "hazard_type": "Heavy Rainfall",
            "severity": "Medium",
            "risk_score": 56,
            "location": "Barak Valley Catchment, Assam",
            "region": "Northeast Zone",
            "latitude": 24.8333,
            "longitude": 92.7789,
            "people_affected": 32000,
            "magnitude": 0.0,
            "rainfall_level": 195.0,
            "wind_speed": 38.0,
            "population_density": 420.0,
            "infrastructure_damage": 38.0,
            "status": "Active",
            "description": "IMD red alert issued for continuous intense precipitation exceeding 190mm in 24 hours with rising river runoff levels.",
            "recommended_actions": [
                "Position emergency inflatable rafts in low-lying sectors",
                "Issue localized flood alert warnings to 24 riverine gram panchayats",
                "Pre-position 50 MT grain pods at elevated block headquarters"
            ],
            "allocated_resources": {"ambulances": 10, "medicalTeams": 6, "rescueTeams": 12, "fireTrucks": 4, "foodSupplies": 2400, "waterSupplies": 4500, "rescueEquipment": 28, "temporaryShelters": 140},
            "source": "India Meteorological Department (IMD)",
            "source_url": "https://mausam.imd.gov.in"
        },
        {
            "id": "DIS-2026-006",
            "title": "Brahmaputra Lowland Inundation",
            "hazard_type": "Flood",
            "severity": "Critical",
            "risk_score": 86,
            "location": "Kaziranga Buffer Corridor, Assam",
            "region": "Northeast Zone",
            "latitude": 26.5775,
            "longitude": 93.1711,
            "people_affected": 210000,
            "magnitude": 0.0,
            "rainfall_level": 245.0,
            "wind_speed": 28.0,
            "population_density": 460.0,
            "infrastructure_damage": 68.0,
            "status": "Active",
            "description": "Brahmaputra river flowing 1.8 meters above highest danger mark; submerging 180 villages and arterial highway NH-715.",
            "recommended_actions": [
                "Operate 60 motor boats for civilian relief ferrying",
                "Erect animal highlands & veterinary field camps",
                "Air drop chlorine purification tablets"
            ],
            "allocated_resources": {"ambulances": 18, "medicalTeams": 10, "rescueTeams": 22, "fireTrucks": 5, "foodSupplies": 5500, "waterSupplies": 8000, "rescueEquipment": 50, "temporaryShelters": 310},
            "source": "Assam State Disaster Management Authority",
            "source_url": "https://asdma.assam.gov.in"
        }
    ]

    for d in disaster_seeds:
        if not db.query(DisasterIncident).filter(DisasterIncident.id == d["id"]).first():
            db.add(DisasterIncident(
                id=d["id"],
                title=d["title"],
                hazard_type=d["hazard_type"],
                severity=d["severity"],
                risk_score=d["risk_score"],
                location=d["location"],
                region=d["region"],
                latitude=d["latitude"],
                longitude=d["longitude"],
                people_affected=d["people_affected"],
                magnitude=d["magnitude"],
                rainfall_level=d["rainfall_level"],
                wind_speed=d["wind_speed"],
                population_density=d["population_density"],
                infrastructure_damage=d["infrastructure_damage"],
                status=d["status"],
                description=d["description"],
                recommended_actions=d["recommended_actions"],
                allocated_resources=d["allocated_resources"],
                is_simulated=False,
                source=d["source"],
                source_url=d["source_url"]
            ))

    # 4. Seed Emergency Teams
    team_seeds = [
        {"id": "TEAM-NDRF-01", "name": "NDRF 1st Battalion Alpha", "type": "Search & Rescue", "specialization": "Urban Collapse & Aquatic Rescue", "members_count": 45, "leader": "Commandant R. K. Nair", "contact": "+91-98110-44210", "status": "Deployed", "assigned_location": "Bay Coastal Sector, Odisha", "assigned_disaster_id": "DIS-2026-001", "equipment_readiness": "Full Readiness", "capacity": 150},
        {"id": "TEAM-MED-04", "name": "AIIMS Trauma Surge Unit 4", "type": "Medical Corps", "specialization": "Mass Casualty Triage & Mobile Surgery", "members_count": 22, "leader": "Dr. Ananya Sen", "contact": "+91-98711-20934", "status": "Deployed", "assigned_location": "Alaknanda Basin, Uttarakhand", "assigned_disaster_id": "DIS-2026-002", "equipment_readiness": "Full Readiness", "capacity": 80},
        {"id": "TEAM-NDRF-04", "name": "NDRF 4th Battalion Charlie", "type": "Search & Rescue", "specialization": "Deep Trench & Mudslide Operations", "members_count": 38, "leader": "Major Vikrant Joshi", "contact": "+91-94450-88312", "status": "Deployed", "assigned_location": "Meppadi, Wayanad", "assigned_disaster_id": "DIS-2026-004", "equipment_readiness": "Full Readiness", "capacity": 120},
        {"id": "TEAM-FIRE-09", "name": "SDRF Tactical Fire & Hazmat", "type": "Fire & Rescue", "specialization": "Industrial Collapse & Gas Mitigation", "members_count": 28, "leader": "Capt. Harish Mehta", "contact": "+91-98240-55678", "status": "Deployed", "assigned_location": "Bhuj Industrial District", "assigned_disaster_id": "DIS-2026-003", "equipment_readiness": "Full Readiness", "capacity": 90},
        {"id": "TEAM-AERO-02", "name": "Disaster Aviation UAV Wing", "type": "Technical & Aerial", "specialization": "Multispectral LiDAR & Thermal Recon", "members_count": 14, "leader": "Squadron Lead K. Verma", "contact": "+91-91234-56789", "status": "Available", "assigned_location": "Central Aviation Base, Nagpur", "assigned_disaster_id": None, "equipment_readiness": "Full Readiness", "capacity": 40},
        {"id": "TEAM-LOG-07", "name": "National Strategic Relief Transport", "type": "Logistics", "specialization": "Heavy Amphibious Convoy & Cold Chain", "members_count": 35, "leader": "Col. B. Deshmukh", "contact": "+91-99887-76655", "status": "Available", "assigned_location": "Central Strategic Depot, Hyderabad", "assigned_disaster_id": None, "equipment_readiness": "Full Readiness", "capacity": 300},
        {"id": "TEAM-MED-08", "name": "Red Cross Mobile Paramedic Unit", "type": "Medical Corps", "specialization": "Field Epidemiology & Water Sanitation", "members_count": 18, "leader": "Dr. T. Sangma", "contact": "+91-98611-33445", "status": "Available", "assigned_location": "Regional Hub, Guwahati", "assigned_disaster_id": None, "equipment_readiness": "Full Readiness", "capacity": 60},
        {"id": "TEAM-SHEL-03", "name": "Camp & Shelter Engineering Corps", "type": "Shelter & Sanitation", "specialization": "Geodesic Tent Erection & Desalination", "members_count": 26, "leader": "Eng. R. Mukherjee", "contact": "+91-97333-22114", "status": "On Standby", "assigned_location": "Forward Depot, Siliguri", "assigned_disaster_id": None, "equipment_readiness": "Full Readiness", "capacity": 200}
    ]

    for t in team_seeds:
        if not db.query(EmergencyTeam).filter(EmergencyTeam.id == t["id"]).first():
            db.add(EmergencyTeam(
                id=t["id"],
                name=t["name"],
                type=t["type"],
                specialization=t["specialization"],
                members_count=t["members_count"],
                leader=t["leader"],
                contact=t["contact"],
                status=t["status"],
                assigned_location=t["assigned_location"],
                assigned_disaster_id=t["assigned_disaster_id"],
                equipment_readiness=t["equipment_readiness"],
                capacity=t["capacity"]
            ))

    # 5. Seed Broadcast Alerts
    alert_seeds = [
        {
            "id": "ALT-901",
            "title": "URGENT: Red Category Coastal Evacuation Warning",
            "message": "Super Cyclone 'Varun' gusting up to 210 km/h. Mandatory evacuation ordered for all low-lying habitations within 10km of Odisha shoreline. Seek designated cyclone shelters immediately.",
            "severity": "Critical",
            "hazard_type": "Cyclone",
            "target_area": "Coastal Odisha (Kendrapara, Jagatsinghpur, Puri districts)",
            "source": "National Emergency Management Centre",
            "channels": ["SMS", "Coastal Sirens", "Digital Grid", "Radio"],
            "acknowledged": False,
            "verified": True
        },
        {
            "id": "ALT-902",
            "title": "FLASH FLOOD WARNING: Alaknanda Basin Overflow",
            "message": "Dangerous river water surge detected at Vishnuprayag gauge. Immediate riverbank clearance required for Rishikesh-Badrinath highway corridor.",
            "severity": "Critical",
            "hazard_type": "Flood",
            "target_area": "Chamoli & Rudraprayag Districts, Uttarakhand",
            "source": "Central Water Commission",
            "channels": ["SMS", "Digital Billboards"],
            "acknowledged": True,
            "acknowledged_by": "Commander Srinivas K",
            "verified": True
        },
        {
            "id": "ALT-903",
            "title": "SEISMIC AFTERSHOCK ALERT: Kutch Rift Basin",
            "message": "Following Mw 6.4 mainshock, emergency personnel must adhere to collapse-containment protocols. Gas lines remain isolated across Bhuj.",
            "severity": "High",
            "hazard_type": "Earthquake",
            "target_area": "Kutch District, Gujarat",
            "source": "National Center for Seismology",
            "channels": ["SMS", "Mobile App Push"],
            "acknowledged": True,
            "acknowledged_by": "District Magistrate Kutch",
            "verified": True
        }
    ]

    for a in alert_seeds:
        if not db.query(BroadcastAlert).filter(BroadcastAlert.id == a["id"]).first():
            db.add(BroadcastAlert(
                id=a["id"],
                title=a["title"],
                message=a["message"],
                severity=a["severity"],
                hazard_type=a["hazard_type"],
                target_area=a["target_area"],
                source=a["source"],
                channels=a["channels"],
                acknowledged=a["acknowledged"],
                acknowledged_by=a.get("acknowledged_by"),
                verified=a["verified"]
            ))

    # 6. Seed Timeline
    timeline_seeds = [
        {"time": "17:45 IST", "title": "Model Inference Executed", "desc": "TreeSHAP pipeline evaluated 8 hydro-basin risk factors for Brahmaputra surge.", "event_type": "info"},
        {"time": "16:30 IST", "title": "Resource Mobilized", "desc": "40 ALS Ambulances dispatched to Odisha coastal staging zone.", "event_type": "info"},
        {"time": "15:10 IST", "title": "Verified Seismic Alert", "desc": "Mw 6.4 shockwave recorded by USGS sensor network in Kutch rift.", "event_type": "critical"},
        {"time": "14:00 IST", "title": "Telemetry Refresh Succeeded", "desc": "Real-time rainfall data ingested from Open-Meteo & IMD radar network.", "event_type": "success"}
    ]

    for t in timeline_seeds:
        if not db.query(ActivityTimeline).filter(ActivityTimeline.title == t["title"]).first():
            db.add(ActivityTimeline(
                time=t["time"],
                title=t["title"],
                desc=t["desc"],
                event_type=t["event_type"]
            ))

    # 7. Seed Data Source Health records
    health_seeds = [
        {"name": "USGS", "title": "USGS Earthquake Hazards Program", "url": "https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php", "freq": 5},
        {"name": "Open-Meteo", "title": "Open-Meteo & ECMWF Hydro-Meteorological NWP", "url": "https://api.open-meteo.com/v1/forecast", "freq": 10},
        {"name": "IMD", "title": "India Meteorological Department Radar Grid", "url": "https://mausam.imd.gov.in", "freq": 10},
        {"name": "CWC", "title": "Central Water Commission Telemetry Stream", "url": "https://cwc.gov.in", "freq": 15}
    ]

    for h in health_seeds:
        if not db.query(DataSourceHealth).filter(DataSourceHealth.source_name == h["name"]).first():
            db.add(DataSourceHealth(
                source_name=h["name"],
                display_title=h["title"],
                endpoint_url=h["url"],
                last_successful_retrieval=datetime.utcnow(),
                last_attempted_retrieval=datetime.utcnow(),
                status="Operational",
                update_frequency_mins=h["freq"],
                is_stale=False,
                record_count=12
            ))

    db.commit()
    print("[AEGIS-AI DB] Database schema initialized and initial operational data seeded successfully.")

if __name__ == "__main__":
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

