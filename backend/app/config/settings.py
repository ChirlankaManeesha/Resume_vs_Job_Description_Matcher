import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI-Powered Resume–Job Description Matcher"
    API_V1_STR: str = "/api"
    
    # Database
    DATABASE_URL: str = "sqlite:///./matcher.db"
    
    # Embedding Model
    MODEL_NAME: str = "all-MiniLM-L6-v2"
    
    # File Limits & Storage
    MAX_FILE_SIZE_MB: int = 10
    TEMP_UPLOAD_DIR: str = "./temp_uploads"
    AUTO_DELETE_TEMP_FILES: bool = True
    ENABLE_PII_MASKING: bool = True
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:8081",
        "http://127.0.0.1:8081",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]
    
    # Scoring Weights (Normalized to sum to 1.0)
    WEIGHT_SKILL: float = 0.40
    WEIGHT_EXPERIENCE: float = 0.25
    WEIGHT_RESPONSIBILITY: float = 0.20
    WEIGHT_EDUCATION: float = 0.10
    WEIGHT_CERTIFICATION: float = 0.05

    # Thresholds for classification
    THRESHOLD_EXCELLENT: float = 90.0
    THRESHOLD_STRONG: float = 75.0
    THRESHOLD_MODERATE: float = 60.0
    THRESHOLD_WEAK: float = 40.0

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
        extra = "ignore"

settings = Settings()
