from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    Boolean,
    DateTime,
    Text,
    JSON,
    ForeignKey
)
from app.database.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String(64), primary_key=True, index=True)
    email = Column(String(128), unique=True, index=True, nullable=False)
    hashed_password = Column(String(256), nullable=False)
    name = Column(String(128), nullable=False)
    role = Column(String(64), default="National Incident Controller")
    department = Column(String(128), default="Disaster Management & Rapid Response Command")
    badge_id = Column(String(64), default="NIC-INDIA-01")
    security_clearance = Column(String(64), default="Level 5 (Unrestricted)")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class DisasterIncident(Base):
    __tablename__ = "disaster_incidents"

    id = Column(String(64), primary_key=True, index=True)
    title = Column(String(256), nullable=False)
    hazard_type = Column(String(64), index=True, nullable=False) # Flood, Heavy Rainfall, Cyclone, Earthquake, Landslide
    severity = Column(String(32), index=True, nullable=False) # Critical, High, Medium, Low
    risk_score = Column(Integer, default=50)
    location = Column(String(256), nullable=False)
    region = Column(String(64), default="National")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    people_affected = Column(Integer, default=0)
    magnitude = Column(Float, default=0.0) # Mw for earthquakes
    rainfall_level = Column(Float, default=0.0) # mm
    wind_speed = Column(Float, default=0.0) # km/h
    population_density = Column(Float, default=400.0) # /km²
    infrastructure_damage = Column(Float, default=20.0) # %
    status = Column(String(32), default="Active") # Active, Under Control, Resolved
    description = Column(Text, default="")
    recommended_actions = Column(JSON, default=list)
    allocated_resources = Column(JSON, default=dict)
    is_simulated = Column(Boolean, default=False)
    source = Column(String(128), default="National Emergency Operations Centre")
    source_url = Column(String(512), nullable=True)
    event_time = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ResourceInventory(Base):
    __tablename__ = "resource_inventory"

    id = Column(String(64), primary_key=True, index=True)
    key = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(128), nullable=False)
    category = Column(String(64), nullable=False)
    total = Column(Integer, default=0)
    allocated = Column(Integer, default=0)
    unit = Column(String(32), default="units")
    location = Column(String(128), default="Central Strategic Reserve")
    operational_status = Column(String(32), default="Operational")
    last_verified = Column(DateTime, default=datetime.utcnow)

class ResourceAllocation(Base):
    __tablename__ = "resource_allocations"

    id = Column(String(64), primary_key=True, index=True)
    disaster_id = Column(String(64), ForeignKey("disaster_incidents.id", ondelete="CASCADE"), nullable=True)
    disaster_title = Column(String(256), default="General Incident Area")
    resource_key = Column(String(64), nullable=False)
    resource_name = Column(String(128), nullable=False)
    quantity = Column(Integer, default=1)
    destination = Column(String(256), default="Sector Base")
    priority = Column(String(32), default="High") # Critical, High, Medium, Low
    status = Column(String(32), default="Pending") # Proposed, Pending, Approved, Dispatched, Delivered, Released, Rejected
    requested_by = Column(String(128), default="District Command Post")
    approved_by = Column(String(128), nullable=True)
    eta = Column(String(64), default="35 mins")
    rejection_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class EmergencyTeam(Base):
    __tablename__ = "emergency_teams"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(128), nullable=False)
    type = Column(String(64), nullable=False) # Search & Rescue, Medical Corps, Fire & Rescue, etc.
    specialization = Column(String(128), default="General Rapid Response")
    members_count = Column(Integer, default=10)
    leader = Column(String(128), default="Team Lead")
    contact = Column(String(64), default="+91-11-2345-0000")
    status = Column(String(32), default="Available") # Available, Deployed, On Standby, In Transit, Rest / Standby
    assigned_location = Column(String(256), default="Regional Command Base")
    assigned_disaster_id = Column(String(64), nullable=True)
    equipment_readiness = Column(String(32), default="Full Readiness")
    capacity = Column(Integer, default=50) # Persons salvage / triage capacity
    last_check_in = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class BroadcastAlert(Base):
    __tablename__ = "broadcast_alerts"

    id = Column(String(64), primary_key=True, index=True)
    title = Column(String(256), nullable=False)
    message = Column(Text, nullable=False)
    severity = Column(String(32), default="High") # Critical, High, Medium, Low
    hazard_type = Column(String(64), default="Flood")
    target_area = Column(String(256), default="National Public Grid")
    source = Column(String(128), default="National Disaster Management Command")
    channels = Column(JSON, default=list) # SMS, Broadcast sirens, Digital Billboards, Mobile App
    acknowledged = Column(Boolean, default=False)
    acknowledged_by = Column(String(128), nullable=True)
    verified = Column(Boolean, default=True)
    expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class PredictionLog(Base):
    __tablename__ = "prediction_logs"

    id = Column(String(64), primary_key=True, index=True)
    hazard_type = Column(String(64), default="Flood")
    location = Column(String(256), nullable=False)
    risk_score = Column(Integer, nullable=False)
    severity = Column(String(32), nullable=False)
    confidence = Column(Float, default=85.0)
    base_value = Column(Float, default=38.0)
    model_version = Column(String(32), default="RF-v2.1")
    inputs = Column(JSON, default=dict)
    shap_contributions = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)

class DataSourceHealth(Base):
    __tablename__ = "data_source_health"

    source_name = Column(String(64), primary_key=True, index=True)
    display_title = Column(String(128), nullable=False)
    endpoint_url = Column(String(512), nullable=False)
    last_successful_retrieval = Column(DateTime, nullable=True)
    last_attempted_retrieval = Column(DateTime, default=datetime.utcnow)
    status = Column(String(32), default="Operational") # Operational, Degraded, Stale, Offline
    last_error = Column(Text, nullable=True)
    update_frequency_mins = Column(Integer, default=5)
    is_stale = Column(Boolean, default=False)
    record_count = Column(Integer, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ActivityTimeline(Base):
    __tablename__ = "activity_timeline"

    id = Column(Integer, primary_key=True, autoincrement=True)
    time = Column(String(32), nullable=False)
    title = Column(String(256), nullable=False)
    desc = Column(Text, nullable=False)
    event_type = Column(String(32), default="info") # critical, warning, info, success
    created_at = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    action = Column(String(64), nullable=False)
    entity_type = Column(String(64), nullable=False)
    entity_id = Column(String(64), nullable=False)
    operator = Column(String(128), default="System")
    details = Column(JSON, default=dict)
    timestamp = Column(DateTime, default=datetime.utcnow)

