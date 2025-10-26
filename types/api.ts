export interface Equipment {
  id: number
  equipment_id: string
  equipment_type: string
  location: string
  health_score: number
  health_status: "normal" | "warning" | "critical"
  failure_probability: number | null
  hours_remaining: number | null
  last_maintenance: string | null
  created_at: string
}

export interface SensorReading {
  id: number
  equipment_id: string
  vibration: number
  temperature: number
  timestamp: string
  created_at: string
}

export interface Prediction {
  id: number
  equipment_id: string
  failure_probability: number
  hours_remaining: number
  status: "normal" | "warning" | "critical"
  created_at: string
}

export interface MaintenanceOrder {
  id: number
  equipment_id: string
  prediction_id: number
  status: "pending" | "in_progress" | "completed"
  created_at: string
}
