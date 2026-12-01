import os
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent

class Settings(BaseSettings):
    PROJECT_NAME: str = "AEGIS-AI Disaster Response Platform"
    VERSION: str = "2.0.0"
    API_PREFIX: str = "/api"
    
    # Environment
    APP_ENV: str = "development"
    DEBUG: bool = True
    
    # Server
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'aegis_ai.db'}")
    
    # Security
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "aegis_national_command_security_key_2026")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "*"
    ]
    
    # ML & Model Paths
    ML_MODELS_DIR: Path = BASE_DIR / "app" / "ml" / "saved_models"
    FLOOD_MODEL_PATH: Path = BASE_DIR / "app" / "ml" / "saved_models" / "flood_risk_model.joblib"
    MODEL_METADATA_PATH: Path = BASE_DIR / "app" / "ml" / "saved_models" / "model_metadata.json"
    
    # Telemetry Polling Intervals (seconds)
    USGS_POLL_INTERVAL: int = 300
    WEATHER_POLL_INTERVAL: int = 600

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()

