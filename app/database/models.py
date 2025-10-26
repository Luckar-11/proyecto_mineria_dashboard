from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.database.db import Base

class Equipment(Base):
    """Modelo de equipos mineros"""
    __tablename__ = "equipment"
    
    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(String(50), unique=True, index=True)
    name = Column(String(100))
    equipment_type = Column(String(50))  # excavadora, perforadora, etc
    location = Column(String(100))
    status = Column(String(20), default="operational")  # operational, maintenance, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relaciones
    sensor_readings = relationship("SensorReading", back_populates="equipment", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="equipment", cascade="all, delete-orphan")
    maintenance_orders = relationship("MaintenanceOrder", back_populates="equipment", cascade="all, delete-orphan")

class SensorReading(Base):
    """Modelo de lecturas de sensores"""
    __tablename__ = "sensor_readings"
    
    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(Integer, ForeignKey("equipment.id"), index=True)
    
    # Datos de sensores
    vibration = Column(Float)  # mm/s
    temperature = Column(Float)  # Celsius
    pressure = Column(Float, nullable=True)  # PSI
    humidity = Column(Float, nullable=True)  # %
    
    # Metadatos
    timestamp = Column(DateTime, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relación
    equipment = relationship("Equipment", back_populates="sensor_readings")

class PredictionStatus(str, enum.Enum):
    NORMAL = "normal"
    WARNING = "warning"
    CRITICAL = "critical"

class Prediction(Base):
    """Modelo de predicciones de fallas"""
    __tablename__ = "predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(Integer, ForeignKey("equipment.id"), index=True)
    
    # Resultados de predicción
    failure_probability = Column(Float)  # 0-1
    hours_remaining = Column(Integer)  # Horas hasta falla estimada
    status = Column(Enum(PredictionStatus), default=PredictionStatus.NORMAL)
    
    # Características usadas
    features_used = Column(String(500))  # JSON string de features
    model_version = Column(String(20), default="1.0")
    
    # Metadatos
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relaciones
    equipment = relationship("Equipment", back_populates="predictions")
    maintenance_orders = relationship("MaintenanceOrder", back_populates="prediction")

class MaintenanceOrderStatus(str, enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class MaintenanceOrder(Base):
    """Modelo de órdenes de mantenimiento"""
    __tablename__ = "maintenance_orders"
    
    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(Integer, ForeignKey("equipment.id"), index=True)
    prediction_id = Column(Integer, ForeignKey("predictions.id"), nullable=True)
    
    # Detalles
    title = Column(String(200))
    description = Column(String(1000))
    priority = Column(String(20))  # low, medium, high, critical
    status = Column(Enum(MaintenanceOrderStatus), default=MaintenanceOrderStatus.PENDING)
    
    # Asignación
    assigned_to = Column(String(100), nullable=True)
    
    # Fechas
    scheduled_date = Column(DateTime, nullable=True)
    completed_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relaciones
    equipment = relationship("Equipment", back_populates="maintenance_orders")
    prediction = relationship("Prediction", back_populates="maintenance_orders")
