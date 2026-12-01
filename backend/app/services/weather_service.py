import logging
from datetime import datetime
import requests
from typing import List, Dict, Any

logger = logging.getLogger("aegis.weather")

# Indian Strategic Monitoring Zones
MONITORED_BASINS = [
    {
        "zone_id": "BASIN-BRAHMAPUTRA",
        "name": "Brahmaputra Valley & Lowlands",
        "location": "Guwahati, Assam",
        "region": "Northeast Zone",
        "lat": 26.1445,
        "lon": 91.7362,
        "hazard_type": "Flood"
    },
    {
        "zone_id": "BASIN-GANGES",
        "name": "Mid-Ganges Basin",
        "location": "Patna, Bihar",
        "region": "East Zone",
        "lat": 25.5941,
        "lon": 85.1376,
        "hazard_type": "Flood"
    },
    {
        "zone_id": "COAST-ODISHA",
        "name": "Bay of Bengal Coastal Sector",
        "location": "Puri / Paradip, Odisha",
        "region": "East Zone",
        "lat": 19.8135,
        "lon": 85.8312,
        "hazard_type": "Cyclone"
    },
    {
        "zone_id": "HIMALAYAN-CHAMOLI",
        "name": "Alaknanda Catchment",
        "location": "Chamoli / Joshimath, Uttarakhand",
        "region": "North Zone",
        "lat": 30.5539,
        "lon": 79.5660,
        "hazard_type": "Heavy Rainfall"
    },
    {
        "zone_id": "GHATS-WAYANAD",
        "name": "Western Ghats Slopes",
        "location": "Wayanad Highland Belt, Kerala",
        "region": "South Zone",
        "lat": 11.6854,
        "lon": 76.1320,
        "hazard_type": "Landslide"
    }
]

def fetch_basin_telemetry(basin: Dict[str, Any]) -> Dict[str, Any]:
    """
    Fetches real meteorological observations and 24h forecasts from Open-Meteo.
    """
    lat, lon = basin["lat"], basin["lon"]
    url = (
        f"https://api.open-meteo.com/v1/forecast"
        f"?latitude={lat}&longitude={lon}"
        f"&current=temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m"
        f"&daily=precipitation_sum,precipitation_probability_max,wind_speed_10m_max"
        f"&timezone=Asia%2FKolkata"
    )
    
    resp = requests.get(url, timeout=6)
    resp.raise_for_status()
    data = resp.json()
    
    current = data.get("current", {})
    daily = data.get("daily", {})
    
    precip_today = daily.get("precipitation_sum", [0.0])[0] if daily.get("precipitation_sum") else 0.0
    wind_max = daily.get("wind_speed_10m_max", [15.0])[0] if daily.get("wind_speed_10m_max") else 15.0
    
    return {
        "zone_id": basin["zone_id"],
        "name": basin["name"],
        "location": basin["location"],
        "region": basin["region"],
        "latitude": lat,
        "longitude": lon,
        "hazard_type": basin["hazard_type"],
        "current_temp_c": current.get("temperature_2m"),
        "rainfall_24h_mm": float(precip_today or 0.0),
        "wind_speed_kmh": float(wind_max or current.get("wind_speed_10m", 0.0)),
        "source": "Open-Meteo / ECMWF Numerical Weather Prediction",
        "timestamp": datetime.utcnow()
    }

def fetch_all_weather_telemetry() -> tuple[List[Dict[str, Any]], Dict[str, Any]]:
    health = {
        "source_name": "Open-Meteo / IMD Regional Telemetry",
        "endpoint": "https://api.open-meteo.com/v1/forecast",
        "success": False,
        "error": None,
        "records_retrieved": 0,
        "timestamp": datetime.utcnow()
    }
    
    results = []
    try:
        for basin in MONITORED_BASINS:
            try:
                res = fetch_basin_telemetry(basin)
                results.append(res)
            except Exception as be:
                logger.warning(f"Error fetching telemetry for basin {basin['name']}: {be}")
                
        health["success"] = len(results) > 0
        health["records_retrieved"] = len(results)
        return results, health
    except Exception as e:
        logger.error(f"Global weather telemetry fetch failed: {e}")
        health["error"] = str(e)
        return [], health

