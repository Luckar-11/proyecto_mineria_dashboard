"use client"

import Header from "@/components/header"
import { DemoBanner } from "@/components/demo-banner"
import { isUsingMockData } from "@/services/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, TrendingDown } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface AnomalyData {
  time: string
  value: number
  baseline: number
  isAnomaly: boolean
}

const generateAnomalyData = (): AnomalyData[] => {
  const data: AnomalyData[] = []
  for (let i = 0; i < 60; i++) {
    const baseline = 2.5 + Math.sin(i / 10) * 0.5
    const value = i > 45 ? baseline + Math.random() * 2 : baseline + (Math.random() - 0.5) * 0.3
    data.push({
      time: `${i}m`,
      value,
      baseline,
      isAnomaly: i > 45,
    })
  }
  return data
}

export default function AnomaliesPage() {
  const showDemoBanner = isUsingMockData()
  const anomalyData = generateAnomalyData()
  const anomalies = anomalyData.filter((d) => d.isAnomaly).length

  return (
    <main className="min-h-screen bg-background">
      {showDemoBanner && <DemoBanner />}
      <Header title="Anomalies" subtitle="Autoencoder-Based Anomaly Detection" />

      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Anomalies Detected</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-400">{anomalies}</div>
              <p className="text-xs text-slate-400 mt-2">In last 60 minutes</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Reconstruction Error</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-400">0.34</div>
              <p className="text-xs text-slate-400 mt-2">Average deviation from baseline</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Model Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className="bg-green-500/20 text-green-400">ACTIVE</Badge>
              <p className="text-xs text-slate-400 mt-2">Monitoring 24/7</p>
            </CardContent>
          </Card>
        </div>

        {/* Model Info */}
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-blue-400" />
              <CardTitle className="text-sm">Autoencoder Model - Anomaly Detection</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-slate-300 space-y-2">
            <p>
              Autoencoders are unsupervised neural networks that learn the normal pattern of equipment behavior. They
              detect anomalies by identifying data points that deviate significantly from the learned baseline.
            </p>
            <p>
              This approach is particularly effective for detecting novel failure modes that were not present in the
              training data, providing robustness against unexpected equipment failures.
            </p>
          </CardContent>
        </Card>

        {/* Chart */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Sensor Value vs Baseline</CardTitle>
            <CardDescription>Red zones indicate detected anomalies</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={anomalyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Legend />
                <Line type="monotone" dataKey="baseline" stroke="#06b6d4" strokeDasharray="5 5" dot={false} />
                <Line type="monotone" dataKey="value" stroke="#f97316" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Anomaly Details */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Recent Anomalies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { time: "14:32", equipment: "Excavator-01", severity: "high", value: 4.2 },
                { time: "14:28", equipment: "Excavator-01", severity: "medium", value: 3.8 },
                { time: "14:24", equipment: "Excavator-01", severity: "high", value: 4.1 },
              ].map((anomaly, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-4 w-4 text-orange-400" />
                    <div>
                      <p className="text-sm font-medium text-slate-300">{anomaly.equipment}</p>
                      <p className="text-xs text-slate-400">{anomaly.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-400">{anomaly.value} mm/s</p>
                    <Badge
                      className={`text-xs ${
                        anomaly.severity === "high" ? "bg-red-500/20 text-red-400" : "bg-orange-500/20 text-orange-400"
                      }`}
                    >
                      {anomaly.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
