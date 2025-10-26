interface HeaderProps {
  title?: string
  subtitle?: string
}

export default function Header({
  title = "SmartMinePredict",
  subtitle = "Predictive Maintenance System",
}: HeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-slate-950">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-cyan-400">{title}</h1>
            <p className="text-slate-400 text-sm mt-1">{subtitle}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400">Last updated: {new Date().toLocaleTimeString()}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
