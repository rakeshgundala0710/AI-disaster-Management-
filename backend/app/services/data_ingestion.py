import logging
from datetime import datetime
from sqlalchemy.orm import Session
from app.database.models import DisasterIncident, DataSourceHealth, ActivityTimeline
from app.services.usgs_service import fetch_usgs_earthquakes
from app.services.weather_service import fetch_all_weather_telemetry

logger = logging.getLogger("aegis.ingestion")

def sync_usgs_earthquakes(db: Session) -> int:
    """
    Ingests official USGS seismic events, checks duplicates, and updates health records.
    """
    events, health = fetch_usgs_earthquakes()
    
    # Update health record
    h_rec = db.query(DataSourceHealth).filter(DataSourceHealth.source_name == "USGS").first()
    if not h_rec:
        h_rec = DataSourceHealth(
            source_name="USGS",
            display_title="USGS National Earthquake Information Center",
            endpoint_url=health["endpoint"],
            update_frequency_mins=5
        )
        db.add(h_rec)
        
    h_rec.last_attempted_retrieval = health["timestamp"]
    if health["success"]:
        h_rec.last_successful_retrieval = health["timestamp"]
        h_rec.status = "Operational"
        h_rec.last_error = None
        h_rec.is_stale = False
        h_rec.record_count = health["records_retrieved"]
    else:
        h_rec.status = "Degraded"
        h_rec.last_error = health["error"]
        
    inserted_count = 0
    for ev in events:
        existing = db.query(DisasterIncident).filter(DisasterIncident.id == ev["id"]).first()
        if not existing:
            incident = DisasterIncident(
                id=ev["id"],
                title=ev["title"],
                hazard_type=ev["hazard_type"],
                severity=ev["severity"],
                risk_score=ev["risk_score"],
                location=ev["location"],
                region=ev["region"],
                latitude=ev["latitude"],
                longitude=ev["longitude"],
                magnitude=ev["magnitude"],
                people_affected=ev["people_affected"],
                status=ev["status"],
                description=ev["description"],
                is_simulated=False,
                source=ev["source"],
                source_url=ev["source_url"],
                event_time=ev["event_time"]
            )
            db.add(incident)
            inserted_count += 1
            
            # Add timeline item for high/critical events
            if ev["severity"] in ["High", "Critical"]:
                tl = ActivityTimeline(
                    time=datetime.utcnow().strftime("%H:%M IST"),
                    title=f"Verified Seismic Event: {ev['title']}",
                    desc=f"Magnitude {ev['magnitude']} detected at depth {ev.get('depth_km', 10)} km.",
                    event_type="critical" if ev["severity"] == "Critical" else "warning"
                )
                db.add(tl)
                
    db.commit()
    return inserted_count

def sync_weather_telemetry(db: Session) -> int:
    """
    Ingests live weather and precipitation telemetry for monitored basins.
    """
    telemetry_list, health = fetch_all_weather_telemetry()
    
    h_rec = db.query(DataSourceHealth).filter(DataSourceHealth.source_name == "Open-Meteo").first()
    if not h_rec:
        h_rec = DataSourceHealth(
            source_name="Open-Meteo",
            display_title="Open-Meteo / IMD Basin Weather Telemetry",
            endpoint_url=health["endpoint"],
            update_frequency_mins=10
        )
        db.add(h_rec)
        
    h_rec.last_attempted_retrieval = health["timestamp"]
    if health["success"]:
        h_rec.last_successful_retrieval = health["timestamp"]
        h_rec.status = "Operational"
        h_rec.last_error = None
        h_rec.is_stale = False
        h_rec.record_count = health["records_retrieved"]
    else:
        h_rec.status = "Degraded"
        h_rec.last_error = health["error"]
        
    updated = 0
    for telem in telemetry_list:
        rain = telem.get("rainfall_24h_mm", 0.0)
        # Update existing active flood/rain incident in that basin if exists
        basin_loc = telem["location"]
        inc = db.query(DisasterIncident).filter(DisasterIncident.location.ilike(f"%{basin_loc}%")).first()
        if inc:
            inc.rainfall_level = rain
            inc.wind_speed = telem.get("wind_speed_kmh", inc.wind_speed)
            inc.updated_at = datetime.utcnow()
            updated += 1
            
    db.commit()
    return updated

def run_all_ingestions(db: Session):
    logger.info("Executing periodic disaster telemetry ingestion...")
    eq_count = sync_usgs_earthquakes(db)
    weather_count = sync_weather_telemetry(db)
    logger.info(f"Ingestion completed: {eq_count} new earthquakes ingested, {weather_count} basins refreshed.")

