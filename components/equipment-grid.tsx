"use client"

import type { Equipment } from "@/types/api"
import EquipmentCard from "./equipment-card"

interface EquipmentGridProps {
  equipment: Equipment[]
  loading: boolean
}

export default function EquipmentGrid({ equipment, loading }: EquipmentGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-6 bg-muted/20 rounded mb-4"></div>
            <div className="h-4 bg-muted/20 rounded mb-2"></div>
            <div className="h-4 bg-muted/20 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Equipment Status</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {equipment.map((eq) => (
          <EquipmentCard key={eq.id} equipment={eq} />
        ))}
      </div>
    </div>
  )
}
