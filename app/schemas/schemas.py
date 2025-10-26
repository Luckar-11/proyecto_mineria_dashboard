from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from enum import Enum

# ============ EQUIPMENT SCHEMAS ============

class EquipmentBase(BaseModel):
    equipment_id: str = Field(..., min_length=1, max_length=50)
    name: str = Field(..., min_length=1, max_length=100)
    equipment_type: str = Field(..., min_length=1, max_length=50)
    location: str = Field(..., min_length=1, max_length=100)

class EquipmentCreate(EquipmentBase):
    pass

class EquipmentUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None

class EquipmentResponse(EquipmentBase):
    id: int
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# ============ SENSOR SCHEMAS ============

class SensorReadingBase(BaseModel):
    equipment_id: str
    vibration: float = Field(..., ge=0)
    temperature: float = Field(..., ge=-50, le=150)
    pressure: Optional[float] = None
    humidity: Optional[float] = None
    timestamp: datetime

class SensorReadingCreate(SensorReadingBase):
    pass

class SensorReadingResponse(SensorReadingBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class SensorBatchCreate(BaseModel):
    """Para ingesta de múltiples lecturas"""
    readings: List[SensorReadingCreate]

# ============ PREDICTION SCHEMAS ============

class PredictionStatus(str, Enum):
    NORMAL = "normal"
    WARNING = "warning"
    CRITICAL = "critical"

class PredictionBase(BaseModel):
    equipment_id: str
    failure_probability: float = Field(..., ge=0, le=1)
    hours_remaining: int = Field(..., ge=0)
    status: PredictionStatus

class PredictionCreate(PredictionBase):
    features_used: Optional[str] = None
    model_version: str = "1.0"

class PredictionResponse(PredictionBase):
    id: int
    created_at: datetime
    model_version: str
    
    class Config:
        from_attributes = True

class EquipmentHealthResponse(BaseModel):
    """Respuesta de salud general del equipo"""
    equipment_id: str
    equipment_name: str
    status: str
    latest_prediction: Optional[PredictionResponse]
    latest_sensor_reading: Optional[SensorReadingResponse]
    maintenance_orders_pending: int

# ============ MAINTENANCE ORDER SCHEMAS ============

class MaintenanceOrderStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class MaintenanceOrderBase(BaseModel):
    equipment_id: str
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=1000)
    priority: str = Field(..., regex="^(low|medium|high|critical)$")

class MaintenanceOrderCreate(MaintenanceOrderBase):
    prediction_id: Optional[int] = None
    scheduled_date: Optional[datetime] = None

class MaintenanceOrderUpdate(BaseModel):
    status: Optional[MaintenanceOrderStatus] = None
    assigned_to: Optional[str] = None
    scheduled_date: Optional[datetime] = None

class MaintenanceOrderResponse(MaintenanceOrderBase):
    id: int
    status: MaintenanceOrderStatus
    assigned_to: Optional[str]
    scheduled_date: Optional[datetime]
    completed_date: Optional[datetime]
    created_at: datetime
    
    class Config:
        from_attributes = True

# ============ ANALYTICS SCHEMAS ============

class EquipmentStatsResponse(BaseModel):
    """Estadísticas de un equipo"""
    equipment_id: str
    total_sensor_readings: int
    avg_vibration: float
    avg_temperature: float
    critical_predictions_count: int
    pending_maintenance_orders: int
    last_reading_timestamp: Optional[datetime]
