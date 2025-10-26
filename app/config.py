from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/smartminepredict"
    
    # API
    API_TITLE: str = "SmartMinePredict API"
    API_VERSION: str = "0.1.0"
    DEBUG: bool = True
    
    # ML Model
    MODEL_PATH: Optional[str] = None
    PREDICTION_THRESHOLD: float = 0.6
    
    class Config:
        env_file = ".env"

settings = Settings()
