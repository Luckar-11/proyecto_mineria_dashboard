from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.database.db import get_db
from app.database.models import SensorReading, Equipment
from app.schemas.schemas import SensorReadingCreate, SensorReadingResponse, SensorBatchCreate
from app.services.prediction_service import PredictionService

router = APIRouter(prefix="/api/sensors", tags=["sensors"])

@router.post("/data", response_model=SensorReadingResponse, status_code=status.HTTP_201_CREATED)
async def create_sensor_reading(
    reading: SensorReadingCreate,
    db: Session = Depends(get_db)
):
    """
    Crea una nueva lectura de sensor
    
    - **equipment_id**: ID del equipo
    - **vibration**: Vibración en mm/s
    - **temperature**: Temperatura en Celsius
    - **timestamp**: Fecha/hora de la lectura
    """
    
    # Verificar que el equipo existe
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == reading.equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {reading.equipment_id} not found"
        )
    
    # Crear lectura
    db_reading = SensorReading(
        equipment_id=equipment.id,
        vibration=reading.vibration,
        temperature=reading.temperature,
        pressure=reading.pressure,
        humidity=reading.humidity,
        timestamp=reading.timestamp
    )
    
    db.add(db_reading)
    db.commit()
    db.refresh(db_reading)
    
    # Trigger predicción automática
    try:
        PredictionService.run_prediction(db, equipment.id)
    except Exception as e:
        print(f"[v0] Prediction error: {str(e)}")
    
    return db_reading

@router.post("/batch", status_code=status.HTTP_201_CREATED)
async def create_sensor_readings_batch(
    batch: SensorBatchCreate,
    db: Session = Depends(get_db)
):
    """
    Ingesta de múltiples lecturas de sensores en una sola petición
    """
    
    created_readings = []
    
    for reading in batch.readings:
        equipment = db.query(Equipment).filter(
            Equipment.equipment_id == reading.equipment_id
        ).first()
        
        if not equipment:
            continue
        
        db_reading = SensorReading(
            equipment_id=equipment.id,
            vibration=reading.vibration,
            temperature=reading.temperature,
            pressure=reading.pressure,
            humidity=reading.humidity,
            timestamp=reading.timestamp
        )
        
        db.add(db_reading)
        created_readings.append(db_reading)
    
    db.commit()
    
    return {
        "message": f"Created {len(created_readings)} sensor readings",
        "count": len(created_readings)
    }

@router.get("/equipment/{equipment_id}/latest")
async def get_latest_sensor_reading(
    equipment_id: str,
    db: Session = Depends(get_db)
):
    """Obtiene la lectura más reciente de un equipo"""
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
    
    reading = db.query(SensorReading).filter(
        SensorReading.equipment_id == equipment.id
    ).order_by(SensorReading.timestamp.desc()).first()
    
    if not reading:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No sensor readings found"
        )
    
    return reading

@router.get("/equipment/{equipment_id}/history")
async def get_sensor_history(
    equipment_id: str,
    hours: int = 24,
    db: Session = Depends(get_db)
):
    """Obtiene historial de lecturas de un equipo"""
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
    
    cutoff_time = datetime.utcnow() - timedelta(hours=hours)
    
    readings = db.query(SensorReading).filter(
        SensorReading.equipment_id == equipment.id,
        SensorReading.timestamp >= cutoff_time
    ).order_by(SensorReading.timestamp.asc()).all()
    
    return {
        "equipment_id": equipment_id,
        "hours": hours,
        "count": len(readings),
        "readings": readings
    }
