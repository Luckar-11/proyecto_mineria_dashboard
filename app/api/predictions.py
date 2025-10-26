from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.database.models import Equipment, Prediction, PredictionStatus
from app.schemas.schemas import PredictionResponse, EquipmentHealthResponse
from app.services.prediction_service import PredictionService

router = APIRouter(prefix="/api/predictions", tags=["predictions"])

@router.post("/run/{equipment_id}", response_model=PredictionResponse)
async def run_prediction(
    equipment_id: str,
    db: Session = Depends(get_db)
):
    """
    Ejecuta predicción de falla para un equipo específico
    """
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
    
    try:
        prediction = PredictionService.run_prediction(db, equipment.id)
        return prediction
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/equipment/{equipment_id}/latest", response_model=PredictionResponse)
async def get_latest_prediction(
    equipment_id: str,
    db: Session = Depends(get_db)
):
    """Obtiene la predicción más reciente de un equipo"""
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
    
    prediction = db.query(Prediction).filter(
        Prediction.equipment_id == equipment.id
    ).order_by(Prediction.created_at.desc()).first()
    
    if not prediction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No predictions found"
        )
    
    return prediction

@router.get("/critical", response_model=list[PredictionResponse])
async def get_critical_predictions(
    db: Session = Depends(get_db)
):
    """Obtiene todas las predicciones críticas"""
    
    predictions = db.query(Prediction).filter(
        Prediction.status == PredictionStatus.CRITICAL
    ).order_by(Prediction.created_at.desc()).all()
    
    return predictions

@router.get("/warnings", response_model=list[PredictionResponse])
async def get_warning_predictions(
    db: Session = Depends(get_db)
):
    """Obtiene todas las predicciones en estado de alerta"""
    
    predictions = db.query(Prediction).filter(
        Prediction.status == PredictionStatus.WARNING
    ).order_by(Prediction.created_at.desc()).all()
    
    return predictions

@router.get("/equipment/{equipment_id}/health", response_model=EquipmentHealthResponse)
async def get_equipment_health(
    equipment_id: str,
    db: Session = Depends(get_db)
):
    """Obtiene estado de salud completo de un equipo"""
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
    
    # Última predicción
    latest_prediction = db.query(Prediction).filter(
        Prediction.equipment_id == equipment.id
    ).order_by(Prediction.created_at.desc()).first()
    
    # Última lectura de sensor
    from app.database.models import SensorReading
    latest_reading = db.query(SensorReading).filter(
        SensorReading.equipment_id == equipment.id
    ).order_by(SensorReading.timestamp.desc()).first()
    
    # Órdenes de mantenimiento pendientes
    from app.database.models import MaintenanceOrder, MaintenanceOrderStatus
    pending_orders = db.query(MaintenanceOrder).filter(
        MaintenanceOrder.equipment_id == equipment.id,
        MaintenanceOrder.status == MaintenanceOrderStatus.PENDING
    ).count()
    
    return EquipmentHealthResponse(
        equipment_id=equipment.equipment_id,
        equipment_name=equipment.name,
        status=equipment.status,
        latest_prediction=latest_prediction,
        latest_sensor_reading=latest_reading,
        maintenance_orders_pending=pending_orders
    )
