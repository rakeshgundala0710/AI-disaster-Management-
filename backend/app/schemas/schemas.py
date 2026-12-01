from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

# --- Auth Schemas ---
class LoginRequest(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: str
    department: str
    badge_id: str
    security_clearance: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

# --- Disaster Schemas ---
class DisasterBase(BaseModel):
    title: str
    hazard_type: str
    severity: str
    risk_score: Optional[int] = 50
    location: str
    region: Optional[str] = "National"
    latitude: float
    longitude: float
    people_affected: Optional[int] = 0
    magnitude: Optional[float] = 0.0
    rainfall_level: Optional[float] = 0.0
    wind_speed: Optional[float] = 0.0
    population_density: Optional[float] = 400.0
    infrastructure_damage: Optional[float] = 20.0
    status: Optional[str] = "Active"
    description: Optional[str] = ""
    recommended_actions: Optional[List[str]] = []
    allocated_resources: Optional[Dict[str, int]] = {}
    is_simulated: Optional[bool] = False
    source: Optional[str] = "National EOC"
    source_url: Optional[str] = None

class DisasterCreate(DisasterBase):
    pass

class DisasterUpdate(BaseModel):
    title: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    people_affected: Optional[int] = None
    infrastructure_damage: Optional[float] = None
    recommended_actions: Optional[List[str]] = None
    allocated_resources: Optional[Dict[str, int]] = None

class DisasterOut(DisasterBase):
    id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Prediction & XAI Schemas ---
class PredictionRequest(BaseModel):
    disaster_type: str = Field(..., alias="disasterType")
    location: str
    magnitude: Optional[float] = 0.0
    rainfall_level: Optional[float] = Field(0.0, alias="rainfallLevel")
    wind_speed: Optional[float] = Field(0.0, alias="windSpeed")
    population_density: Optional[float] = Field(400.0, alias="populationDensity")
    infrastructure_damage: Optional[float] = Field(20.0, alias="infrastructureDamage")
    people_affected: Optional[int] = Field(5000, alias="peopleAffected")
    river_discharge: Optional[float] = Field(None, alias="riverDischarge")
    soil_moisture: Optional[float] = Field(None, alias="soilMoisture")
    elevation: Optional[float] = 50.0

    class Config:
        populate_by_name = True

class ShapFeatureOut(BaseModel):
    feature: str
    value: str
    shap_value: float = Field(..., alias="shapValue")
    impact: str # positive or negative
    importance_score: int = Field(..., alias="importanceScore")
    description: str

    class Config:
        populate_by_name = True

class FeatureImportanceOut(BaseModel):
    name: str
    importance: int
    shap: float
    impact: str

class PredictionResponse(BaseModel):
    disaster_type: str = Field(..., alias="disasterType")
    location: str
    severity: str
    severity_class: str = Field(..., alias="severityClass")
    risk_score: int = Field(..., alias="riskScore")
    confidence: float
    base_value: float = Field(..., alias="baseValue")
    model_version: str = Field(..., alias="modelVersion")
    shap_contributions: List[ShapFeatureOut] = Field(..., alias="shapContributions")
    feature_importance: List[FeatureImportanceOut] = Field(..., alias="featureImportance")
    explanation_text: str = Field(..., alias="explanationText")
    top_factors: List[ShapFeatureOut] = Field(..., alias="topFactors")
    mitigating_factors: List[ShapFeatureOut] = Field(..., alias="mitigatingFactors")
    timestamp: str
    is_simulated: bool = Field(False, alias="isSimulated")
    missing_data_warnings: List[str] = Field(default=[], alias="missingDataWarnings")

    class Config:
        populate_by_name = True

# --- Resource Schemas ---
class ResourceItem(BaseModel):
    name: str
    category: str
    total: int
    allocated: int
    unit: str
    location: str
    operational_status: str

class AllocationCreate(BaseModel):
    disaster_id: Optional[str] = Field(None, alias="disasterId")
    disaster_title: Optional[str] = Field(None, alias="disasterTitle")
    resource_key: str = Field(..., alias="resourceKey")
    quantity: int
    destination: Optional[str] = "Emergency Sector Base"
    priority: Optional[str] = "High"
    requested_by: Optional[str] = Field("District Command Post", alias="requestedBy")

    class Config:
        populate_by_name = True

class AllocationStatusUpdate(BaseModel):
    status: str # Approved, Dispatched, Delivered, Released, Rejected
    approved_by: Optional[str] = None
    rejection_reason: Optional[str] = None

class AllocationOut(BaseModel):
    id: str
    disaster_id: Optional[str] = Field(None, alias="disasterId")
    disaster_title: str = Field(..., alias="disasterTitle")
    resource_category: str = Field(..., alias="resourceCategory")
    resource_name: str = Field(..., alias="resourceName")
    quantity: int
    destination: str
    priority: str
    status: str
    requested_by: str = Field(..., alias="requestedBy")
    approved_by: Optional[str] = Field(None, alias="approvedBy")
    allocated_at: str = Field(..., alias="allocatedAt")
    eta: str
    rejection_reason: Optional[str] = Field(None, alias="rejectionReason")

    class Config:
        populate_by_name = True

class RecommendationRequest(BaseModel):
    disaster_id: str
    hazard_type: str
    severity: str
    people_affected: int
    location: str

class RecommendedResourceItem(BaseModel):
    resource_key: str
    resource_name: str
    suggested_quantity: int
    available_quantity: int
    unit: str
    reason: str

class RecommendationResponse(BaseModel):
    disaster_id: str
    severity: str
    recommendations: List[RecommendedResourceItem]
    recommended_teams: List[Dict[str, Any]]
    eligibility_notes: List[str]

# --- Team Schemas ---
class TeamBase(BaseModel):
    name: str
    type: str
    specialization: Optional[str] = "General Rapid Response"
    members_count: Optional[int] = Field(10, alias="members")
    leader: str
    contact: Optional[str] = "+91-11-2345-0000"
    status: Optional[str] = "Available"
    assigned_location: Optional[str] = Field("Regional Command Base", alias="assignedLocation")
    assigned_disaster_id: Optional[str] = None
    equipment_readiness: Optional[str] = Field("Full Readiness", alias="equipmentReadiness")
    capacity: Optional[int] = 50

    class Config:
        populate_by_name = True

class TeamCreate(TeamBase):
    pass

class TeamUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    leader: Optional[str] = None
    contact: Optional[str] = None
    assigned_location: Optional[str] = Field(None, alias="assignedLocation")
    assigned_disaster_id: Optional[str] = None
    equipment_readiness: Optional[str] = Field(None, alias="equipmentReadiness")
    members_count: Optional[int] = Field(None, alias="members")

    class Config:
        populate_by_name = True

class TeamOut(TeamBase):
    id: str
    last_check_in: str = Field(..., alias="lastCheckIn")

    class Config:
        populate_by_name = True

# --- Alert Schemas ---
class AlertCreate(BaseModel):
    title: str
    message: str
    severity: str
    hazard_type: Optional[str] = "Flood"
    target_area: Optional[str] = Field("National Public Grid", alias="targetArea")
    source: Optional[str] = "National Disaster Management Command"
    channels: Optional[List[str]] = ["SMS", "Sirens", "Digital Grid"]
    expires_at: Optional[datetime] = None

    class Config:
        populate_by_name = True

class AlertOut(BaseModel):
    id: str
    title: str
    message: str
    severity: str
    hazard_type: str
    target_area: str
    source: str
    channels: List[str]
    acknowledged: bool
    acknowledged_by: Optional[str]
    verified: bool
    timestamp: str
    expires_at: Optional[str] = None

# --- Health Schemas ---
class DataSourceHealthOut(BaseModel):
    source_name: str
    display_title: str
    endpoint_url: str
    last_successful_retrieval: Optional[str]
    last_attempted_retrieval: str
    status: str
    last_error: Optional[str]
    update_frequency_mins: int
    is_stale: bool
    record_count: int

# --- Timeline Schemas ---
class TimelineItemOut(BaseModel):
    id: Optional[int] = None
    time: str
    title: str
    desc: str
    type: str # critical, warning, info, success

