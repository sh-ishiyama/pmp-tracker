export function ProgressBar({
  value,
  max,
  colorClass = 'bg-indigo-600',
  trackClass = 'bg-gray-100',
}: {
  value: number
  max: number
  colorClass?: string
  trackClass?: string
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className={`w-full h-3 rounded-full overflow-hidden ${trackClass}`}>
      <div
        className={`h-full rounded-full transition-all ${colorClass}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
