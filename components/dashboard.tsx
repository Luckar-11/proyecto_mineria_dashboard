"use client"

import type { Equipment } from "@/types/api"
import EquipmentGrid from "./equipment-grid"
import CriticalAlerts from "./critical-alerts"
import StatsOverview from "./stats-overview"

interface DashboardProps {
  equipment: Equipment[]
  loading: boolean
  error: string | null
}

export default function Dashboard({ equipment, loading, error }: DashboardProps) {
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="card status-danger">
          <p className="font-semibold">Error loading data</p>
          <p className="text-sm mt-2">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <StatsOverview equipment={equipment} loading={loading} />
      <CriticalAlerts equipment={equipment} loading={loading} />
      <EquipmentGrid equipment={equipment} loading={loading} />
    </div>
  )
}
