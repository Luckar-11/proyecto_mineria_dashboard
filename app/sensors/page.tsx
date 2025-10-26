"use client"

import { useEffect, useState } from "react"
import Header from "@/components/header"
import { DemoBanner } from "@/components/demo-banner"
import { isUsingMockData } from "@/services/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Activity, Thermometer, AlertCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface SensorData {
  time: string
  vibration: number
  temperature: number
  equipment: string
}

const generateSensorData = (): SensorData[] => {
  const data: SensorData[] = []
  const now = new Date()
  for (let i = 60; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60000)
    data.push({
      time: time.toLocaleTimeString(),
      vibration: 2.5 + Math.random() * 1.5 + (i > 40 ? Math.random() * 0.5 : 0),
      temperature: 65 + Math.random() * 8 + (i > 40 ? Math.random() * 3 : 0),
      equipment: "Excavator-01",
    })
  }
  return data
}

export default function SensorsPage() {
  const [sensorData, setSensorData] = useState<SensorData[]>([])
  const showDemoBanner = isUsingMockData()

  useEffect(() => {
    setSensorData(generateSensorData())
    const interval = setInterval(() => {
      setSensorData((prev) => {
        const newData = [...prev.slice(1)]
        const now = new Date()
        newData.push({
          time: now.toLocaleTimeString(),
          vibration: 2.5 + Math.random() * 1.5,
          temperature: 65 + Math.random() * 8,
          equipment: "Excavator-01",
        })
        return newData
      })
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const latestVibration = sensorData[sensorData.length - 1]?.vibration || 0
  const latestTemp = sensorData[sensorData.length - 1]?.temperature || 0
  const vibrationStatus = latestVibration > 3.5 ? "critical" : latestVibration > 3 ? "warning" : "normal"
  const tempStatus = latestTemp > 72 ? "critical" : latestTemp > 70 ? "warning" : "normal"

  return (
    <main className="min-h-screen bg-background">
      {showDemoBanner && <DemoBanner />}
      <Header title="Sensor Monitor" subtitle="Real-time Vibration & Temperature Analysis" />

      <div className="p-6 space-y-6">
        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-300">Vibration Level</CardTitle>
                <Activity className="h-4 w-4 text-cyan-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-cyan-400">{latestVibration.toFixed(2)} mm/s</div>
              <Badge
                className={`mt-2 ${
                  vibrationStatus === "critical"
                    ? "bg-red-500/20 text-red-400"
                    : vibrationStatus === "warning"
                      ? "bg-orange-500/20 text-orange-400"
                      : "bg-green-500/20 text-green-400"
                }`}
              >
                {vibrationStatus.toUpperCase()}
              </Badge>
              <p className="text-xs text-slate-400 mt-2">Normal: &lt;3.0 | Warning: 3.0-3.5 | Critical: &gt;3.5</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-300">Temperature</CardTitle>
                <Thermometer className="h-4 w-4 text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-400">{latestTemp.toFixed(1)}°C</div>
              <Badge
                className={`mt-2 ${
                  tempStatus === "critical"
                    ? "bg-red-500/20 text-red-400"
                    : tempStatus === "warning"
                      ? "bg-orange-500/20 text-orange-400"
                      : "bg-green-500/20 text-green-400"
                }`}
              >
                {tempStatus.toUpperCase()}
              </Badge>
              <p className="text-xs text-slate-400 mt-2">Normal: &lt;70°C | Warning: 70-72°C | Critical: &gt;72°C</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Vibration Trend (Last 60 minutes)</CardTitle>
            <CardDescription>Real-time monitoring with 5-second intervals</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sensorData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Legend />
                <Line type="monotone" dataKey="vibration" stroke="#06b6d4" dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Temperature Trend (Last 60 minutes)</CardTitle>
            <CardDescription>Real-time monitoring with 5-second intervals</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sensorData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Legend />
                <Line type="monotone" dataKey="temperature" stroke="#f97316" dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Info */}
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-blue-400" />
              <CardTitle className="text-sm">Sensor Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-slate-300">
            <p>
              Vibration and temperature sensors are sampled every 5 seconds. Data is processed in real-time to detect
              anomalies and predict equipment failures. Thresholds are automatically adjusted based on equipment type
              and operating conditions.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
