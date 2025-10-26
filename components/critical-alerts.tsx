"use client"

import type { Equipment } from "@/types/api"
import { AlertCircle, TrendingDown, CheckCircle } from "lucide-react"

interface CriticalAlertsProps {
  equipment: Equipment[]
  loading: boolean
}

export default function CriticalAlerts({ equipment, loading }: CriticalAlertsProps) {
  const criticalEquipment = equipment
    .filter((e) => e.health_status === "critical")
    .sort((a, b) => (b.failure_probability || 0) - (a.failure_probability || 0))
    .slice(0, 5)

  if (loading) {
    return (
      <div className="card">
        <p className="text-muted">Loading alerts...</p>
      </div>
    )
  }

  if (criticalEquipment.length === 0) {
    return (
      <div className="card bg-success/5 border-success/30">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-success" />
          <p className="text-success">All equipment operating normally</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card status-critical">
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle className="w-5 h-5 pulse-critical" />
        <h2 className="text-lg font-bold">Critical Alerts</h2>
      </div>
      <div className="space-y-3">
        {criticalEquipment.map((eq) => (
          <div
            key={eq.id}
            className="flex items-center justify-between p-3 bg-danger/10 rounded border border-danger/30"
          >
            <div className="flex-1">
              <p className="font-semibold">{eq.equipment_id}</p>
              <p className="text-sm text-muted mt-1">
                Failure probability: {((eq.failure_probability || 0) * 100).toFixed(1)}%
              </p>
              {eq.hours_remaining && (
                <p className="text-sm text-danger mt-1 flex items-center gap-1">
                  <TrendingDown className="w-4 h-4" />
                  {eq.hours_remaining} hours remaining
                </p>
              )}
            </div>
            <div className="text-right">
              <span className="px-3 py-1 bg-danger/20 text-danger rounded text-sm font-semibold">CRITICAL</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
