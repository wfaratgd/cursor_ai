function formatCount(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`
  }
  return num.toString()
}

export interface StatItemProps {
  value: number
  label: string
  ariaLabel: string
}

export function StatItem({ value, label, ariaLabel }: StatItemProps) {
  return (
    <div aria-label={ariaLabel}>
      <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
        {formatCount(value)}
      </span>
      <span className="text-gray-500 dark:text-gray-400 ml-1">{label}</span>
    </div>
  )
}
