"use client"

import Header from "@/components/header"
import { DemoBanner } from "@/components/demo-banner"
import { isUsingMockData } from "@/services/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface MaintenanceOrder {
  id: string
  equipment: string
  type: string
  status: "pending" | "in_progress" | "completed"
  priority: "low" | "medium" | "high" | "critical"
  createdAt: string
  dueDate: string
  description: string
}

const orders: MaintenanceOrder[] = [
  {
    id: "MO-001",
    equipment: "Excavator-01",
    type: "Bearing Replacement",
    status: "pending",
    priority: "critical",
    createdAt: "2024-01-15 10:30",
    dueDate: "2024-01-17 18:00",
    description: "Replace main drive shaft bearing due to misalignment detected by CNN model",
  },
  {
    id: "MO-002",
    equipment: "Drill-02",
    type: "Rotor Balancing",
    status: "in_progress",
    priority: "high",
    createdAt: "2024-01-14 14:20",
    dueDate: "2024-01-16 12:00",
    description: "Dynamic balancing of rotor assembly",
  },
  {
    id: "MO-003",
    equipment: "Pump-03",
    type: "Suction Line Inspection",
    status: "completed",
    priority: "medium",
    createdAt: "2024-01-13 09:15",
    dueDate: "2024-01-15 17:00",
    description: "Check inlet pressure and suction line for blockages",
  },
]

export default function MaintenancePage() {
  const showDemoBanner = isUsingMockData()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-400"
      case "in_progress":
        return "bg-blue-500/20 text-blue-400"
      case "completed":
        return "bg-green-500/20 text-green-400"
      default:
        return "bg-slate-500/20 text-slate-400"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-500/20 text-red-400 border-red-500/50"
      case "high":
        return "bg-orange-500/20 text-orange-400 border-orange-500/50"
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
      default:
        return "bg-green-500/20 text-green-400 border-green-500/50"
    }
  }

  return (
    <main className="min-h-screen bg-background">
      {showDemoBanner && <DemoBanner />}
      <Header title="Maintenance" subtitle="Work Orders & Task Management" />

      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-cyan-400">{orders.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-400">
                {orders.filter((o) => o.status === "pending").length}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-400">
                {orders.filter((o) => o.status === "in_progress").length}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">
                {orders.filter((o) => o.status === "completed").length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="in_progress">In Progress</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          {["all", "pending", "in_progress", "completed"].map((tab) => (
            <TabsContent key={tab} value={tab} className="space-y-4 mt-4">
              {orders
                .filter((order) => tab === "all" || order.status === tab)
                .map((order) => (
                  <Card key={order.id} className="bg-slate-900 border-slate-800">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{order.id}</CardTitle>
                          <CardDescription>{order.equipment}</CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Badge className={`border ${getPriorityColor(order.priority)}`}>
                            {order.priority.toUpperCase()}
                          </Badge>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status.replace("_", " ").toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-300 mb-1">Task Type</p>
                        <p className="text-sm text-slate-400">{order.type}</p>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-300 mb-1">Description</p>
                        <p className="text-sm text-slate-400">{order.description}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-slate-400 mb-1">Created</p>
                          <p className="text-sm text-slate-300">{order.createdAt}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 mb-1">Due Date</p>
                          <p className="text-sm text-slate-300">{order.dueDate}</p>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        {order.status === "pending" && (
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            Start Work
                          </Button>
                        )}
                        {order.status === "in_progress" && (
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            Mark Complete
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </main>
  )
}
