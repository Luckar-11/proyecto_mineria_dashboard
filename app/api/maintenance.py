from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.database.models import Equipment, MaintenanceOrder, MaintenanceOrderStatus, Prediction
from app.schemas.schemas import (
    MaintenanceOrderCreate,
    MaintenanceOrderUpdate,
    MaintenanceOrderResponse
)

router = APIRouter(prefix="/api/maintenance", tags=["maintenance"])

@router.post("/orders", response_model=MaintenanceOrderResponse, status_code=status.HTTP_201_CREATED)
async def create_maintenance_order(
    order: MaintenanceOrderCreate,
    db: Session = Depends(get_db)
):
    """
    Crea una nueva orden de mantenimiento
    """
    
    equipment = db.query(Equipment).filter(
        Equipment.equipment_id == order.equipment_id
    ).first()
    
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {order.equipment_id} not found"
        )
    
    # Verificar predicción si se proporciona
    if order.prediction_id:
        prediction = db.query(Prediction).filter(
            Prediction.id == order.prediction_id
        ).first()
        
        if not prediction:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Prediction {order.prediction_id} not found"
            )
    
    db_order = MaintenanceOrder(
        equipment_id=equipment.id,
        prediction_id=order.prediction_id,
        title=order.title,
        description=order.description,
        priority=order.priority,
        scheduled_date=order.scheduled_date
    )
    
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    
    return db_order

@router.get("/orders", response_model=list[MaintenanceOrderResponse])
async def get_maintenance_orders(
    status: str = None,
    equipment_id: str = None,
    db: Session = Depends(get_db)
):
    """
    Obtiene órdenes de mantenimiento con filtros opcionales
    """
    
    query = db.query(MaintenanceOrder)
    
    if status:
        query = query.filter(MaintenanceOrder.status == status)
    
    if equipment_id:
        equipment = db.query(Equipment).filter(
            Equipment.equipment_id == equipment_id
        ).first()
        
        if equipment:
            query = query.filter(MaintenanceOrder.equipment_id == equipment.id)
    
    orders = query.order_by(MaintenanceOrder.created_at.desc()).all()
    
    return orders

@router.get("/orders/{order_id}", response_model=MaintenanceOrderResponse)
async def get_maintenance_order(
    order_id: int,
    db: Session = Depends(get_db)
):
    """Obtiene una orden de mantenimiento específica"""
    
    order = db.query(MaintenanceOrder).filter(
        MaintenanceOrder.id == order_id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Maintenance order {order_id} not found"
        )
    
    return order

@router.patch("/orders/{order_id}", response_model=MaintenanceOrderResponse)
async def update_maintenance_order(
    order_id: int,
    update: MaintenanceOrderUpdate,
    db: Session = Depends(get_db)
):
    """Actualiza una orden de mantenimiento"""
    
    order = db.query(MaintenanceOrder).filter(
        MaintenanceOrder.id == order_id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Maintenance order {order_id} not found"
        )
    
    # Actualizar campos
    if update.status:
        order.status = update.status
    if update.assigned_to:
        order.assigned_to = update.assigned_to
    if update.scheduled_date:
        order.scheduled_date = update.scheduled_date
    
    db.commit()
    db.refresh(order)
    
    return order

@router.get("/pending", response_model=list[MaintenanceOrderResponse])
async def get_pending_orders(
    db: Session = Depends(get_db)
):
    """Obtiene todas las órdenes pendientes"""
    
    orders = db.query(MaintenanceOrder).filter(
        MaintenanceOrder.status == MaintenanceOrderStatus.PENDING
    ).order_by(MaintenanceOrder.created_at.asc()).all()
    
    return orders

@router.get("/critical", response_model=list[MaintenanceOrderResponse])
async def get_critical_orders(
    db: Session = Depends(get_db)
):
    """Obtiene órdenes críticas pendientes"""
    
    orders = db.query(MaintenanceOrder).filter(
        MaintenanceOrder.status == MaintenanceOrderStatus.PENDING,
        MaintenanceOrder.priority == "critical"
    ).order_by(MaintenanceOrder.created_at.asc()).all()
    
    return orders
