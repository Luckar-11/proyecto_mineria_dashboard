"use client"

import Header from "@/components/header"
import { DemoBanner } from "@/components/demo-banner"
import { isUsingMockData } from "@/services/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Brain } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Prediction {
  id: string
  equipment: string
  model: string
  failureProbability: number
  hoursRemaining: number
  confidence: number
  features: { name: string; importance: number }[]
}

const predictions: Prediction[] = [
  {
    id: "1",
    equipment: "Excavator-01",
    model: "XGBoost",
    failureProbability: 0.87,
    hoursRemaining: 48,
    confidence: 0.94,
    features: [
      { name: "Vibration RMS", importance: 0.35 },
      { name: "Temperature", importance: 0.28 },
      { name: "Kurtosis", importance: 0.22 },
      { name: "Operating Hours", importance: 0.15 },
    ],
  },
  {
    id: "2",
    equipment: "Drill-02",
    model: "LSTM",
    failureProbability: 0.62,
    hoursRemaining: 72,
    confidence: 0.89,
    features: [
      { name: "Temporal Pattern", importance: 0.4 },
      { name: "Degradation Rate", importance: 0.3 },
      { name: "Seasonal Trend", importance: 0.2 },
      { name: "Anomaly Score", importance: 0.1 },
    ],
  },
  {
    id: "3",
    equipment: "Pump-03",
    model: "Isolation Forest",
    failureProbability: 0.45,
    hoursRemaining: 120,
    confidence: 0.85,
    features: [
      { name: "Anomaly Score", importance: 0.5 },
      { name: "Deviation from Baseline", importance: 0.3 },
      { name: "Outlier Probability", importance: 0.2 },
    ],
  },
]

export default function PredictionsPage() {
  const showDemoBanner = isUsingMockData()

  const getModelColor = (model: string) => {
    switch (model) {
      case "XGBoost":
        return "bg-cyan-500/20 text-cyan-400 border-cyan-500/50"
      case "LSTM":
        return "bg-purple-500/20 text-purple-400 border-purple-500/50"
      case "Isolation Forest":
        return "bg-green-500/20 text-green-400 border-green-500/50"
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/50"
    }
  }

  const getRiskColor = (probability: number) => {
    if (probability > 0.75) return "bg-red-500/20 text-red-400"
    if (probability > 0.5) return "bg-orange-500/20 text-orange-400"
    return "bg-green-500/20 text-green-400"
  }

  return (
    <main className="min-h-screen bg-background">
      {showDemoBanner && <DemoBanner />}
      <Header title="Predictions" subtitle="ML Model Analysis & Failure Forecasting" />

      <div className="p-6 space-y-6">
        {/* Model Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { name: "XGBoost", desc: "Binary Classification", color: "text-cyan-400" },
            { name: "LSTM", desc: "Time Series", color: "text-purple-400" },
            { name: "CNN", desc: "Root Cause", color: "text-blue-400" },
            { name: "Autoencoder", desc: "Anomaly Detection", color: "text-green-400" },
          ].map((model) => (
            <Card key={model.name} className="bg-slate-900 border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-300">{model.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-lg font-bold ${model.color}`}>{model.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Predictions List */}
        <div className="space-y-4">
          {predictions.map((pred) => (
            <Card key={pred.id} className="bg-slate-900 border-slate-800">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{pred.equipment}</CardTitle>
                    <CardDescription>Prediction ID: {pred.id}</CardDescription>
                  </div>
                  <Badge className={`border ${getModelColor(pred.model)}`}>{pred.model}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-slate-800">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="features">Feature Importance</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4 mt-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-slate-400 mb-2">Failure Probability</p>
                        <div className="text-2xl font-bold text-cyan-400">
                          {(pred.failureProbability * 100).toFixed(0)}%
                        </div>
                        <Badge className={`mt-2 ${getRiskColor(pred.failureProbability)}`}>
                          {pred.failureProbability > 0.75
                            ? "CRITICAL"
                            : pred.failureProbability > 0.5
                              ? "WARNING"
                              : "NORMAL"}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 mb-2">Hours Remaining</p>
                        <div className="text-2xl font-bold text-orange-400">{pred.hoursRemaining}h</div>
                        <p className="text-xs text-slate-400 mt-2">Until predicted failure</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 mb-2">Model Confidence</p>
                        <div className="text-2xl font-bold text-green-400">{(pred.confidence * 100).toFixed(0)}%</div>
                        <p className="text-xs text-slate-400 mt-2">Prediction accuracy</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400 mb-2">Failure Probability Progress</p>
                      <Progress value={pred.failureProbability * 100} className="h-2" />
                    </div>
                  </TabsContent>

                  <TabsContent value="features" className="space-y-3 mt-4">
                    {pred.features.map((feature, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between mb-1">
                          <p className="text-sm text-slate-300">{feature.name}</p>
                          <p className="text-sm font-semibold text-cyan-400">
                            {(feature.importance * 100).toFixed(0)}%
                          </p>
                        </div>
                        <Progress value={feature.importance * 100} className="h-1.5" />
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Model Info */}
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-400" />
              <CardTitle className="text-sm">ML Models Explanation</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-slate-300 space-y-2">
            <p>
              <strong>XGBoost:</strong> Binary classification model that predicts failure within 72 hours based on
              sensor features (vibration RMS, temperature, kurtosis).
            </p>
            <p>
              <strong>LSTM:</strong> Long Short-Term Memory network that analyzes temporal patterns in sensor data to
              predict degradation trends and remaining useful life.
            </p>
            <p>
              <strong>Isolation Forest:</strong> Anomaly detection model that identifies unusual patterns that deviate
              from normal equipment behavior.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
