"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Activity, TrendingUp, Zap, AlertTriangle, Wrench, BarChart3, Menu, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

const navItems = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    description: "Overview & Health Status",
  },
  {
    label: "Sensor Monitor",
    href: "/sensors",
    icon: Activity,
    description: "Real-time Vibration & Temperature",
  },
  {
    label: "Predictions",
    href: "/predictions",
    icon: TrendingUp,
    description: "XGBoost & LSTM Models",
  },
  {
    label: "Diagnostics",
    href: "/diagnostics",
    icon: Zap,
    description: "CNN Root Cause Analysis",
  },
  {
    label: "Anomalies",
    href: "/anomalies",
    icon: AlertTriangle,
    description: "Autoencoder Detection",
  },
  {
    label: "Maintenance",
    href: "/maintenance",
    icon: Wrench,
    description: "Work Orders & Tasks",
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    description: "Reports & Insights",
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          "w-64 bg-slate-950 border-r border-slate-800 flex flex-col transition-all duration-300 fixed md:relative h-full z-40",
          isOpen ? "left-0" : "-left-64 md:left-0",
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-cyan-400">SmartMinePredict</h1>
          <p className="text-xs text-slate-400 mt-1">Predictive Maintenance</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-start gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-cyan-500/20 border border-cyan-500/50 text-cyan-400"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200",
                )}
              >
                <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{item.label}</p>
                  <p className="text-xs text-slate-500 truncate">{item.description}</p>
                </div>
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-900 rounded-lg p-3">
            <p className="text-xs font-semibold text-slate-300">ML Models Active</p>
            <div className="mt-2 space-y-1">
              <p className="text-xs text-cyan-400">✓ XGBoost</p>
              <p className="text-xs text-cyan-400">✓ LSTM</p>
              <p className="text-xs text-cyan-400">✓ CNN</p>
              <p className="text-xs text-cyan-400">✓ Autoencoder</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setIsOpen(false)} />}
    </>
  )
}
