import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "Operational"

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "operational"
    assert data["telemetry_stream"] == "ONLINE"

def test_health_sources():
    response = client.get("/api/health/sources")
    assert response.status_code == 200
    sources = response.json()
    assert len(sources) >= 2
    source_names = [s["source_name"] for s in sources]
    assert "USGS" in source_names
    assert "Open-Meteo" in source_names

def test_disasters_list():
    response = client.get("/api/disasters")
    assert response.status_code == 200
    disasters = response.json()
    assert len(disasters) >= 5
    # Verify no wildfire
    for d in disasters:
        assert d["type"] != "Wildfire"
        assert len(d["coordinates"]) == 2

def test_dashboard_summary():
    response = client.get("/api/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert "stats" in data
    assert "resourceUtilizationData" in data
    assert "regionalStats" in data
    stats = data["stats"]
    assert stats["totalActiveDisasters"] > 0
    assert stats["totalResourceUnits"] > 0
    assert stats["availableResourceUnits"] >= 0

def test_ml_prediction_flood():
    payload = {
        "disasterType": "Flood",
        "location": "Brahmaputra Valley, Assam",
        "rainfallLevel": 280.0,
        "windSpeed": 45.0,
        "populationDensity": 650.0,
        "infrastructureDamage": 75.0,
        "peopleAffected": 85000
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["disasterType"] == "Flood"
    assert data["riskScore"] >= 60 # High/Critical risk for severe rainfall & infrastructure damage
    assert data["confidence"] > 80.0
    assert len(data["shapContributions"]) > 0
    assert data["isSimulated"] is False

def test_explain_shap_additivity():
    payload = {
        "disasterType": "Flood",
        "location": "Alaknanda Basin",
        "rainfallLevel": 220.0,
        "windSpeed": 30.0,
        "populationDensity": 400.0,
        "infrastructureDamage": 60.0
    }
    response = client.post("/api/explain", json=payload)
    assert response.status_code == 200
    data = response.json()
    base_val = data["baseValue"]
    shap_vals = [f["shapValue"] for f in data["shapContributions"]]
    reconstructed = base_val + sum(shap_vals)
    # Verify mathematical accuracy within 1 point due to rounding
    assert abs(reconstructed - data["riskScore"]) < 1.0

def test_resources_inventory_and_allocation():
    # 1. Fetch inventory
    res = client.get("/api/resources")
    assert res.status_code == 200
    inv = res.json()
    assert "ambulances" in inv
    initial_alloc = inv["ambulances"]["allocated"]

    # 2. Allocate 2 units
    alloc_payload = {
        "resourceKey": "ambulances",
        "quantity": 2,
        "destination": "Test Forward Staging",
        "priority": "High",
        "disasterTitle": "Test Incident"
    }
    alloc_res = client.post("/api/resources/allocate", json=alloc_payload)
    assert alloc_res.status_code == 200
    alloc_data = alloc_res.json()
    assert alloc_data["success"] is True
    alloc_id = alloc_data["allocation"]["id"]

    # 3. Check inventory was deducted
    res_after = client.get("/api/resources").json()
    assert res_after["ambulances"]["allocated"] == initial_alloc + 2

    # 4. Release allocation and verify inventory restored
    patch_res = client.patch(f"/api/resources/allocations/{alloc_id}", json={"status": "Released"})
    assert patch_res.status_code == 200
    res_restored = client.get("/api/resources").json()
    assert res_restored["ambulances"]["allocated"] == initial_alloc

def test_teams_crud():
    # List teams
    res = client.get("/api/teams")
    assert res.status_code == 200
    teams = res.json()
    assert len(teams) >= 6

    # Create team
    create_payload = {
        "name": "NDRF Test Squad",
        "type": "Search & Rescue",
        "leader": "Inspector Ramesh",
        "members": 15,
        "status": "Available"
    }
    create_res = client.post("/api/teams", json=create_payload)
    assert create_res.status_code == 200
    new_team = create_res.json()
    team_id = new_team["id"]

    # Update team status
    update_res = client.patch(f"/api/teams/{team_id}", json={"status": "Deployed"})
    assert update_res.status_code == 200
    assert update_res.json()["status"] == "Deployed"

    # Delete team
    del_res = client.delete(f"/api/teams/{team_id}")
    assert del_res.status_code == 200

def test_alerts_and_acknowledgement():
    # List alerts
    res = client.get("/api/alerts")
    assert res.status_code == 200
    alerts = res.json()
    assert len(alerts) >= 1

    # Acknowledge first unacknowledged alert
    unack = next((a for a in alerts if not a["acknowledged"]), None)
    if unack:
        ack_res = client.post(f"/api/alerts/{unack['id']}/acknowledge?operator=TestCommander")
        assert ack_res.status_code == 200
        assert ack_res.json()["acknowledged"] is True

