import logging
from datetime import datetime
import requests
from typing import List, Dict, Any

logger = logging.getLogger("aegis.usgs")

USGS_FEED_URL = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson"

# Indian subcontinent bounding box + immediate seismic influence zones
# Lat: 6.0 to 38.0 N, Lon: 68.0 to 98.0 E
INDIA_BBOX = {
    "min_lat": 6.0,
    "max_lat": 38.0,
    "min_lon": 68.0,
    "max_lon": 98.0
}

def is_within_india_region(lat: float, lon: float) -> bool:
    return (
        INDIA_BBOX["min_lat"] <= lat <= INDIA_BBOX["max_lat"] and
        INDIA_BBOX["min_lon"] <= lon <= INDIA_BBOX["max_lon"]
    )

def fetch_usgs_earthquakes() -> tuple[List[Dict[str, Any]], Dict[str, Any]]:
    """
    Fetches official verified seismic telemetry from USGS GeoJSON feed,
    filtering specifically for events in or bordering India.
    Returns: (list_of_parsed_events, health_status_dict)
    """
    health = {
        "source_name": "USGS Seismic Network",
        "endpoint": USGS_FEED_URL,
        "success": False,
        "error": None,
        "records_retrieved": 0,
        "timestamp": datetime.utcnow()
    }
    
    try:
        resp = requests.get(USGS_FEED_URL, timeout=8)
        resp.raise_for_status()
        data = resp.json()
        features = data.get("features", [])
        
        parsed_events = []
        for feat in features:
            props = feat.get("properties", {})
            geom = feat.get("geometry", {})
            coords = geom.get("coordinates", [])
            
            if len(coords) < 2:
                continue
                
            lon, lat = coords[0], coords[1]
            depth_km = coords[2] if len(coords) > 2 else 10.0
            
            if not is_within_india_region(lat, lon):
                continue
                
            mag = float(props.get("mag") or 0.0)
            place = props.get("place") or "South Asia Seismic Zone"
            event_id = feat.get("id") or f"usgs_{int(props.get('time', 0))}"
            event_time_epoch = props.get("time")
            event_time = (
                datetime.utcfromtimestamp(event_time_epoch / 1000.0)
                if event_time_epoch
                else datetime.utcnow()
            )
            
            # Classify severity based on standard seismic scale
            if mag >= 6.5:
                severity = "Critical"
                risk_score = min(99, int(mag * 12 + 15))
            elif mag >= 5.0:
                severity = "High"
                risk_score = int(mag * 11 + 10)
            elif mag >= 3.5:
                severity = "Medium"
                risk_score = int(mag * 10)
            else:
                severity = "Low"
                risk_score = int(mag * 8)
                
            parsed_events.append({
                "id": f"EQ-USGS-{event_id}",
                "title": f"Mw {mag:.1f} - {place}",
                "hazard_type": "Earthquake",
                "severity": severity,
                "risk_score": risk_score,
                "location": place,
                "region": "Seismic Zone",
                "latitude": float(lat),
                "longitude": float(lon),
                "magnitude": mag,
                "depth_km": depth_km,
                "people_affected": int(mag * 12000) if mag >= 5.0 else 0,
                "status": "Active" if mag >= 4.5 else "Under Control",
                "description": f"Verified seismic event Mw {mag:.1f} at depth {depth_km:.1f} km recorded by global seismic sensor array.",
                "source": "USGS Earthquake Hazards Program",
                "source_url": props.get("url") or USGS_FEED_URL,
                "is_simulated": False,
                "event_time": event_time
            })
            
        health["success"] = True
        health["records_retrieved"] = len(parsed_events)
        return parsed_events, health

    except Exception as e:
        logger.warning(f"USGS Earthquake feed retrieval error: {e}")
        health["error"] = str(e)
        return [], health

