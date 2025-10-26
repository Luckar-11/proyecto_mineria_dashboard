"use client"

import { useEffect, useState } from "react"
import Header from "@/components/header"
import Dashboard from "@/components/dashboard"
import { DemoBanner } from "@/components/demo-banner"
import type { Equipment } from "@/types/api"
import { fetchEquipment, isUsingMockData } from "@/services/api"

export default function Home() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const showDemoBanner = isUsingMockData()

  useEffect(() => {
    const loadEquipment = async () => {
      try {
        setLoading(true)
        const data = await fetchEquipment()
        setEquipment(data)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load equipment")
        console.error("[v0] Error loading equipment:", err)
      } finally {
        setLoading(false)
      }
    }

    loadEquipment()
    const interval = setInterval(loadEquipment, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <main className="min-h-screen bg-background">
      {showDemoBanner && <DemoBanner />}
      <Header title="Dashboard" subtitle="Equipment Health Overview" />
      <Dashboard equipment={equipment} loading={loading} error={error} />
    </main>
  )
}
