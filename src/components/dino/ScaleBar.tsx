import { formatMeasurement } from '../../lib/utils'

interface ScaleBarProps {
  label: string
  value: number
  unit: 'm' | 'kg' | 'km/h'
  max: number
  color?: string
}

export default function ScaleBar({ label, value, unit, max, color = 'bg-brand' }: ScaleBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="uppercase text-fossil">{label}</span>
        <span className="font-bold text-paper">{formatMeasurement(value, unit)}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${label}: ${value} ${unit}`}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-ink-alt"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
