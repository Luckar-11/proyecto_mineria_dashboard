"use client"

import type { Equipment } from "@/types/api"
import { AlertCircle, CheckCircle } from "lucide-react"

interface EquipmentCardProps {
  equipment: Equipment
}

export default function EquipmentCard({ equipment }: EquipmentCardProps) {
  const statusConfig = {
    critical: { bg: "bg-danger/10", border: "border-danger/30", text: "text-danger", label: "CRITICAL" },
    warning: { bg: "bg-warning/10", border: "border-warning/30", text: "text-warning", label: "WARNING" },
    normal: { bg: "bg-success/10", border: "border-success/30", text: "text-success", label: "NORMAL" },
  }

  const config = statusConfig[equipment.health_status as keyof typeof statusConfig] || statusConfig.normal
  const Icon = equipment.health_status === "critical" ? AlertCircle : CheckCircle

  return (
    <div className={`card border-2 ${config.border}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold">{equipment.equipment_id}</h3>
          <p className="text-sm text-muted mt-1">{equipment.equipment_type}</p>
        </div>
        <div className={`${config.bg} p-2 rounded`}>
          <Icon className={`w-5 h-5 ${config.text}`} />
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-muted">Health Score</span>
            <span className="font-semibold">{(equipment.health_score * 100).toFixed(0)}%</span>
          </div>
          <div className="w-full bg-muted/20 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                equipment.health_status === "critical"
                  ? "bg-danger"
                  : equipment.health_status === "warning"
                    ? "bg-warning"
                    : "bg-success"
              }`}
              style={{ width: `${equipment.health_score * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted">Failure Probability</p>
            <p className="font-semibold text-primary">{((equipment.failure_probability || 0) * 100).toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-muted">Hours Remaining</p>
            <p
              className={`font-semibold ${equipment.hours_remaining && equipment.hours_remaining < 48 ? "text-danger" : "text-success"}`}
            >
              {equipment.hours_remaining ? `${equipment.hours_remaining}h` : "N/A"}
            </p>
          </div>
        </div>
      </div>

      <div className={`${config.bg} border ${config.border} rounded p-3`}>
        <p className={`text-sm font-semibold ${config.text}`}>{config.label}</p>
      </div>
    </div>
  )
}
