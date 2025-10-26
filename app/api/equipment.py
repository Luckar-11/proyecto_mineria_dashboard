from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.database.models import Equipment, SensorReading, MaintenanceOrder, MaintenanceOrderStatus
from app.schemas.schemas import EquipmentCreate, EquipmentUpdate, EquipmentResponse
import numpy as np

router = APIRouter(prefix="/api/equipment", tags=["equipment"])

@router.post("/", response_model=EquipmentResponse, status_code=status.HTTP_201_CREATED)
async def create_equipment(
    equipment: EquipmentCreate,
    db: Session = Depends(get_db)
):
    """Crea un nuevo equipo"""
    
    # Verificar que no exista
    existing = db.query(Equipment).filter(
        Equipment.equipment_id == equipment.equipment_id
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Equipment {equipment.equipment_id} already exists"
        )
    
    db_equipment = Equipment(
        equipment_id=equipment.equipment_id,
        name=equipment.name,
        equipment_type=equipment.equipment_type,
        location=equipment.location
    )
    
    db.add(db_equipment)
    db.commit()
    db.refresh(db_equipment)
    
    return db_equipment

@router.get("/", response_model=list[EquipmentResponse])
async def list_equipment(
    db: Session = Depends(get_db)
):
    """Lista todos los equipos"""
    
    equipment = db.query(Equipment).all()
    return equipment

@router.get("/{equipment_id}", response_model=EquipmentResponse)
async def get_equipment(
    equipment_id: str,
    db: Session = Depends(get_db)
):
    """Obtiene un equipo específico"""
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
    
    return equipment

@router.patch("/{equipment_id}", response_model=EquipmentResponse)
async def update_equipment(
    equipment_id: str,
    update: EquipmentUpdate,
    db: Session = Depends(get_db)
):
    """Actualiza un equipo"""
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
    
    if update.name:
        equipment.name = update.name
    if update.location:
        equipment.location = update.location
    if update.status:
        equipment.status = update.status
    
    db.commit()
    db.refresh(equipment)
    
    return equipment

@router.get("/{equipment_id}/stats")
async def get_equipment_stats(
    equipment_id: str,
    db: Session = Depends(get_db)
):
    """Obtiene estadísticas de un equipo"""
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
    
    # Contar lecturas
    total_readings = db.query(SensorReading).filter(
        SensorReading.equipment_id == equipment.id
    ).count()
    
    # Promedios
    readings = db.query(SensorReading).filter(
        SensorReading.equipment_id == equipment.id
    ).all()
    
    avg_vibration = np.mean([r.vibration for r in readings]) if readings else 0
    avg_temperature = np.mean([r.temperature for r in readings]) if readings else 0
    
    # Predicciones críticas
    from app.database.models import Prediction, PredictionStatus
    critical_predictions = db.query(Prediction).filter(
        Prediction.equipment_id == equipment.id,
        Prediction.status == PredictionStatus.CRITICAL
    ).count()
    
    # Órdenes pendientes
    pending_orders = db.query(MaintenanceOrder).filter(
        MaintenanceOrder.equipment_id == equipment.id,
        MaintenanceOrder.status == MaintenanceOrderStatus.PENDING
    ).count()
    
    last_reading = db.query(SensorReading).filter(
        SensorReading.equipment_id == equipment.id
    ).order_by(SensorReading.timestamp.desc()).first()
    
    return {
        "equipment_id": equipment_id,
        "total_sensor_readings": total_readings,
        "avg_vibration": float(avg_vibration),
        "avg_temperature": float(avg_temperature),
        "critical_predictions_count": critical_predictions,
        "pending_maintenance_orders": pending_orders,
        "last_reading_timestamp": last_reading.timestamp if last_reading else None
    }
