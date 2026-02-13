import { useState } from 'react'
import { ChartPlaceholder, DataTable, KPICard } from '../components'

const DATE_RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'ytd', label: 'Year to date' },
] as const

const REGION_OPTIONS = [
  { value: 'all', label: 'All regions' },
  { value: 'us', label: 'United States' },
  { value: 'eu', label: 'Europe' },
  { value: 'apac', label: 'Asia Pacific' },
] as const

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All categories' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'apparel', label: 'Apparel' },
  { value: 'home', label: 'Home & Garden' },
] as const

interface TableRow {
  id: string
  product: string
  revenue: string
  units: number
  region: string
  status: string
}

const SAMPLE_DATA: TableRow[] = [
  { id: '1', product: 'Wireless Earbuds Pro', revenue: '$12,450', units: 142, region: 'US', status: 'Active' },
  { id: '2', product: 'Laptop Stand', revenue: '$8,230', units: 165, region: 'EU', status: 'Active' },
  { id: '3', product: 'Running Shoes', revenue: '$24,890', units: 192, region: 'APAC', status: 'Active' },
  { id: '4', product: 'Coffee Maker', revenue: '$5,670', units: 87, region: 'US', status: 'Active' },
  { id: '5', product: 'Leather Backpack', revenue: '$18,420', units: 92, region: 'EU', status: 'Active' },
  { id: '6', product: 'Analog Watch', revenue: '$31,200', units: 195, region: 'US', status: 'Active' },
  { id: '7', product: 'Desk Lamp', revenue: '$4,180', units: 76, region: 'APAC', status: 'Low stock' },
  { id: '8', product: 'Gaming Keyboard', revenue: '$22,950', units: 153, region: 'US', status: 'Active' },
  { id: '9', product: 'Water Bottle', revenue: '$6,340', units: 317, region: 'EU', status: 'Active' },
]

const TABLE_COLUMNS = [
  { key: 'product', header: 'Product' },
  { key: 'revenue', header: 'Revenue' },
  { key: 'units', header: 'Units' },
  { key: 'region', header: 'Region' },
  {
    key: 'status',
    header: 'Status',
    render: (row: TableRow) => (
      <span
        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
          row.status === 'Active'
            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
        }`}
      >
        {row.status}
      </span>
    ),
  },
]

export function DashboardPage() {
  const [dateRange, setDateRange] = useState('30d')
  const [region, setRegion] = useState('all')
  const [category, setCategory] = useState('all')

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Monitor your key metrics and performance
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 shadow-sm dark:shadow-none">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="date-range"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Date range
            </label>
            <select
              id="date-range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {DATE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" aria-hidden />

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="region"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Region
            </label>
            <select
              id="region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {REGION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="category"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => alert('Filters applied')}
            className="ml-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
          >
            Apply filters
          </button>
        </div>

        {/* KPI Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Total Revenue"
            value="$134,340"
            trend="+12.5%"
            trendUp
            subtitle="vs last period"
          />
          <KPICard
            title="Orders"
            value="1,429"
            trend="+8.2%"
            trendUp
            subtitle="vs last period"
          />
          <KPICard
            title="Avg. Order Value"
            value="$94.02"
            trend="-2.1%"
            trendUp={false}
            subtitle="vs last period"
          />
          <KPICard
            title="Conversion Rate"
            value="3.24%"
            trend="+0.4%"
            trendUp
            subtitle="vs last period"
          />
        </div>

        {/* Charts */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartPlaceholder title="Revenue Overview" type="Area chart" height={300} />
          <ChartPlaceholder title="Orders by Region" type="Bar chart" height={300} />
        </div>

        <div className="mb-8">
          <ChartPlaceholder title="Traffic & Conversion Funnel" type="Funnel" height={240} />
        </div>

        {/* Data Table */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Top Products
            </h2>
            <button
              type="button"
              className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              onClick={() => alert('Export')}
            >
              Export
            </button>
          </div>
          <DataTable<TableRow>
            columns={TABLE_COLUMNS}
            data={SAMPLE_DATA}
            caption="Top performing products by revenue"
          />
        </div>
      </div>
    </div>
  )
}
