export interface ChartPlaceholderProps {
  /** Chart title */
  title: string
  /** Chart height */
  height?: number
  /** Optional chart type label */
  type?: string
}

export function ChartPlaceholder({ title, height = 280, type = 'Chart' }: ChartPlaceholderProps) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">
          {type}
        </span>
      </div>
      <div
        className="rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-center"
        style={{ height }}
        aria-hidden
      >
        <div className="flex flex-col items-center gap-2 text-gray-400 dark:text-gray-500">
          <svg
            className="size-12"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"
            />
          </svg>
          <span className="text-sm font-medium">Chart placeholder</span>
          <span className="text-xs">Connect a charting library</span>
        </div>
      </div>
    </div>
  )
}
