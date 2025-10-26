export function DemoBanner() {
  return (
    <div className="bg-amber-900/20 border-b border-amber-700/30 px-4 py-2 text-center text-sm text-amber-200">
      Demo Mode: Using sample data. Connect your backend at{" "}
      <code className="bg-amber-900/40 px-2 py-1 rounded text-amber-100">NEXT_PUBLIC_API_URL</code>
    </div>
  )
}
