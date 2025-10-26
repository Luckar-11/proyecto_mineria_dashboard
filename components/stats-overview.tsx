"use client"

import type { Equipment } from "@/types/api"
import { AlertCircle, CheckCircle, AlertTriangle, Zap } from "lucide-react"

interface StatsOverviewProps {
  equipment: Equipment[]
  loading: boolean
}

export default function StatsOverview({ equipment, loading }: StatsOverviewProps) {
  const critical = equipment.filter((e) => e.health_status === "critical").length
  const warning = equipment.filter((e) => e.health_status === "warning").length
  const normal = equipment.filter((e) => e.health_status === "normal").length
  const total = equipment.length

  const stats = [
    {
      label: "Total Equipment",
      value: total,
      icon: Zap,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Critical",
      value: critical,
      icon: AlertCircle,
      color: "text-danger",
      bgColor: "bg-danger/10",
    },
    {
      label: "Warning",
      value: warning,
      icon: AlertTriangle,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      label: "Normal",
      value: normal,
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div key={stat.label} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm">{stat.label}</p>
                <p className="text-3xl font-bold mt-2">{loading ? "-" : stat.value}</p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <Icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
