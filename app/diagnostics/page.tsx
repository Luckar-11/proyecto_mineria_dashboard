"use client"

import Header from "@/components/header"
import { DemoBanner } from "@/components/demo-banner"
import { isUsingMockData } from "@/services/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Zap } from "lucide-react"

interface Diagnostic {
  equipment: string
  rootCause: string
  confidence: number
  description: string
  recommendation: string
  severity: "critical" | "warning" | "info"
}

const diagnostics: Diagnostic[] = [
  {
    equipment: "Excavator-01",
    rootCause: "Bearing Misalignment",
    confidence: 0.92,
    description:
      "CNN analysis of vibration spectrogram detected characteristic frequency peaks at 2.3x shaft speed, indicating bearing misalignment in the main drive shaft.",
    recommendation: "Schedule bearing realignment maintenance within 48 hours",
    severity: "critical",
  },
  {
    equipment: "Drill-02",
    rootCause: "Unbalance in Rotor",
    confidence: 0.88,
    description:
      "Spectral analysis shows dominant frequency at 1x shaft speed with high amplitude, typical of rotor unbalance. CNN model confidence: 88%.",
    recommendation: "Perform dynamic balancing of rotor assembly",
    severity: "warning",
  },
  {
    equipment: "Pump-03",
    rootCause: "Cavitation Detected",
    confidence: 0.85,
    description:
      "Acoustic signature analysis reveals cavitation patterns in pump discharge. Temperature spike correlates with pressure drop.",
    recommendation: "Check inlet pressure and suction line for blockages",
    severity: "warning",
  },
]

export default function DiagnosticsPage() {
  const showDemoBanner = isUsingMockData()

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-500/20 text-red-400 border-red-500/50"
      case "warning":
        return "bg-orange-500/20 text-orange-400 border-orange-500/50"
      default:
        return "bg-blue-500/20 text-blue-400 border-blue-500/50"
    }
  }

  return (
    <main className="min-h-screen bg-background">
      {showDemoBanner && <DemoBanner />}
      <Header title="Diagnostics" subtitle="CNN-Based Root Cause Analysis" />

      <div className="p-6 space-y-6">
        {/* Model Info */}
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-400" />
              <CardTitle className="text-sm">CNN Model - Root Cause Diagnosis</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-slate-300">
            <p>
              Convolutional Neural Networks analyze vibration spectrograms to identify the root cause of equipment
              failures. The model converts time-domain sensor data into frequency-domain images (spectrograms) and
              classifies failure patterns with high accuracy.
            </p>
          </CardContent>
        </Card>

        {/* Diagnostics */}
        <div className="space-y-4">
          {diagnostics.map((diag, idx) => (
            <Card key={idx} className="bg-slate-900 border-slate-800">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{diag.equipment}</CardTitle>
                    <CardDescription>Root Cause Analysis</CardDescription>
                  </div>
                  <Badge className={`border ${getSeverityColor(diag.severity)}`}>{diag.severity.toUpperCase()}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Root Cause</p>
                    <p className="text-lg font-semibold text-cyan-400">{diag.rootCause}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">CNN Confidence</p>
                    <p className="text-lg font-semibold text-green-400">{(diag.confidence * 100).toFixed(0)}%</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-300 mb-2">Analysis</p>
                  <p className="text-sm text-slate-400">{diag.description}</p>
                </div>

                <div className="bg-slate-800/50 rounded-lg p-3">
                  <p className="text-sm font-semibold text-slate-300 mb-1">Recommendation</p>
                  <p className="text-sm text-slate-400">{diag.recommendation}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  )
}
