export interface KPICardProps {
  /** Card title */
  title: string
  /** Main value to display */
  value: string | number
  /** Optional trend (e.g., +12.5%) */
  trend?: string
  /** Whether trend is positive (green) or negative (red) */
  trendUp?: boolean
  /** Optional subtitle or period */
  subtitle?: string
}

export function KPICard({ title, value, trend, trendUp = true, subtitle }: KPICardProps) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 shadow-sm dark:shadow-none">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
        {value}
      </p>
      {(trend || subtitle) && (
        <div className="mt-2 flex items-center gap-2">
          {trend && (
            <span
              className={`text-sm font-medium ${
                trendUp
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {trend}
            </span>
          )}
          {subtitle && (
            <span className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</span>
          )}
        </div>
      )}
    </div>
  )
}
