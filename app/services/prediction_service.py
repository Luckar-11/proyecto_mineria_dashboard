import numpy as np
from datetime import datetime, timedelta
from typing import Tuple, Dict
from sqlalchemy.orm import Session
from app.database.models import SensorReading, Equipment, Prediction, PredictionStatus
from app.schemas.schemas import PredictionCreate

class PredictionService:
    """Servicio de predicciones usando modelos ML"""
    
    VIBRATION_THRESHOLD_WARNING = 7.5  # mm/s
    VIBRATION_THRESHOLD_CRITICAL = 12.0  # mm/s
    TEMPERATURE_THRESHOLD_WARNING = 85  # Celsius
    TEMPERATURE_THRESHOLD_CRITICAL = 100  # Celsius
    
    @staticmethod
    def extract_features(sensor_readings: list) -> Dict[str, float]:
        """
        Extrae características de las lecturas de sensores
        para alimentar el modelo ML
        """
        if not sensor_readings:
            return {}
        
        vibrations = [r.vibration for r in sensor_readings]
        temperatures = [r.temperature for r in sensor_readings]
        
        features = {
            "vibration_mean": float(np.mean(vibrations)),
            "vibration_std": float(np.std(vibrations)),
            "vibration_max": float(np.max(vibrations)),
            "vibration_min": float(np.min(vibrations)),
            "temperature_mean": float(np.mean(temperatures)),
            "temperature_std": float(np.std(temperatures)),
            "temperature_max": float(np.max(temperatures)),
            "reading_count": len(sensor_readings),
        }
        
        return features
    
    @staticmethod
    def predict_failure(features: Dict[str, float]) -> Tuple[float, int, PredictionStatus]:
        """
        Predice probabilidad de falla y horas restantes
        
        En MVP: Usa reglas simples. Luego se reemplaza con XGBoost
        """
        
        vibration_score = 0.0
        temperature_score = 0.0
        
        # Scoring de vibración
        if features.get("vibration_max", 0) > PredictionService.VIBRATION_THRESHOLD_CRITICAL:
            vibration_score = 0.9
        elif features.get("vibration_max", 0) > PredictionService.VIBRATION_THRESHOLD_WARNING:
            vibration_score = 0.6
        elif features.get("vibration_mean", 0) > 5.0:
            vibration_score = 0.3
        
        # Scoring de temperatura
        if features.get("temperature_max", 0) > PredictionService.TEMPERATURE_THRESHOLD_CRITICAL:
            temperature_score = 0.9
        elif features.get("temperature_max", 0) > PredictionService.TEMPERATURE_THRESHOLD_WARNING:
            temperature_score = 0.6
        elif features.get("temperature_mean", 0) > 70:
            temperature_score = 0.3
        
        # Probabilidad combinada (promedio ponderado)
        failure_probability = (vibration_score * 0.6 + temperature_score * 0.4)
        
        # Estimación de horas restantes
        if failure_probability > 0.8:
            hours_remaining = np.random.randint(12, 48)
            status = PredictionStatus.CRITICAL
        elif failure_probability > 0.5:
            hours_remaining = np.random.randint(48, 168)
            status = PredictionStatus.WARNING
        else:
            hours_remaining = 720  # 30 días
            status = PredictionStatus.NORMAL
        
        return failure_probability, hours_remaining, status
    
    @staticmethod
    def get_latest_readings(db: Session, equipment_id: int, hours: int = 24) -> list:
        """Obtiene las lecturas más recientes de un equipo"""
        cutoff_time = datetime.utcnow() - timedelta(hours=hours)
        
        readings = db.query(SensorReading).filter(
            SensorReading.equipment_id == equipment_id,
            SensorReading.timestamp >= cutoff_time
        ).order_by(SensorReading.timestamp.desc()).all()
        
        return readings
    
    @staticmethod
    def run_prediction(db: Session, equipment_id: int) -> Prediction:
        """
        Ejecuta predicción completa para un equipo:
        1. Obtiene lecturas recientes
        2. Extrae características
        3. Predice falla
        4. Guarda resultado
        """
        
        # Obtener equipo
        equipment = db.query(Equipment).filter(
            Equipment.id == equipment_id
        ).first()
        
        if not equipment:
            raise ValueError(f"Equipment {equipment_id} not found")
        
        # Obtener lecturas recientes (últimas 24 horas)
        readings = PredictionService.get_latest_readings(db, equipment_id, hours=24)
        
        if not readings:
            raise ValueError(f"No sensor readings found for equipment {equipment_id}")
        
        # Extraer características
        features = PredictionService.extract_features(readings)
        
        # Predecir
        failure_prob, hours_remaining, status = PredictionService.predict_failure(features)
        
        # Guardar predicción
        prediction = Prediction(
            equipment_id=equipment_id,
            failure_probability=failure_prob,
            hours_remaining=hours_remaining,
            status=status,
            features_used=str(features),
            model_version="1.0"
        )
        
        db.add(prediction)
        db.commit()
        db.refresh(prediction)
        
        return prediction
