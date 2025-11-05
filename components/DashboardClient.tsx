'use client'

import { useState, useMemo } from 'react'
import { AnalyticsData, AnalyticsFilters, ChartDataPoint, LineChartDataPoint, PieChartDataPoint } from '@/types/analytics'
import { filterAnalyticsData, aggregateMetrics } from '@/lib/analyticsApi'
import FilterPanel from './FilterPanel'
import BarChart from './charts/BarChart'
import LineChart from './charts/LineChart'
import PieChart from './charts/PieChart'
import MetricCard from './MetricCard'
import DarkModeToggle from './DarkModeToggle'

interface DashboardClientProps {
  initialData: AnalyticsData[]
}

export default function DashboardClient({ initialData }: DashboardClientProps) {
  const [filters, setFilters] = useState<AnalyticsFilters>({
    startDate: null,
    endDate: null,
    userType: 'all',
    source: 'all',
  })

  // Filter data based on current filters
  const filteredData = useMemo(() => {
    return filterAnalyticsData(initialData, filters)
  }, [initialData, filters])

  // Calculate aggregated metrics
  const metrics = useMemo(() => {
    return aggregateMetrics(filteredData)
  }, [filteredData])

  // Prepare data for Line Chart (daily trends)
  const lineChartData = useMemo(() => {
    const dailyData = new Map<string, { pageViews: number; visitors: number }>()

    filteredData.forEach((item) => {
      const existing = dailyData.get(item.date) || { pageViews: 0, visitors: 0 }
      dailyData.set(item.date, {
        pageViews: existing.pageViews + item.pageViews,
        visitors: existing.visitors + item.uniqueVisitors,
      })
    })

    return Array.from(dailyData.entries())
      .map(([date, data]) => ({
        date,
        pageViews: data.pageViews,
        visitors: data.visitors,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14) // Last 14 days
  }, [filteredData])

  // Prepare data for Bar Chart (source comparison)
  const barChartData = useMemo(() => {
    const sourceData = new Map<string, number>()

    filteredData.forEach((item) => {
      const existing = sourceData.get(item.source) || 0
      sourceData.set(item.source, existing + item.pageViews)
    })

    return Array.from(sourceData.entries()).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }))
  }, [filteredData])

  // Prepare data for Pie Chart (user type distribution)
  const pieChartData = useMemo(() => {
    const userTypeData = new Map<string, number>()
    const colors: Record<string, string> = {
      new: '#3b82f6',
      returning: '#10b981',
      premium: '#f59e0b',
    }

    filteredData.forEach((item) => {
      const existing = userTypeData.get(item.userType) || 0
      userTypeData.set(item.userType, existing + item.uniqueVisitors)
    })

    return Array.from(userTypeData.entries()).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      fill: colors[name] || '#6b7280',
    }))
  }, [filteredData])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
          <DarkModeToggle />
        </div>

        {/* Filters */}
        <FilterPanel filters={filters} onFilterChange={setFilters} />

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Page Views"
            value={metrics.totalPageViews}
            change={12.5}
          />
          <MetricCard
            title="Total Visitors"
            value={metrics.totalVisitors}
            change={8.3}
          />
          <MetricCard
            title="Avg. Bounce Rate"
            value={`${(metrics.avgBounceRate * 100).toFixed(1)}%`}
            change={-2.4}
          />
          <MetricCard
            title="Total Revenue"
            value={`$${metrics.totalRevenue.toLocaleString()}`}
            change={15.7}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <LineChart data={lineChartData} title="Traffic Trends (Last 14 Days)" />
          <BarChart data={barChartData} title="Traffic by Source" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PieChart data={pieChartData} title="User Type Distribution" />
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Key Insights</h3>
            <div className="space-y-4 text-gray-700 dark:text-gray-300">
              <div className="border-l-4 border-blue-500 pl-4">
                <p className="font-semibold">Total Conversions</p>
                <p className="text-2xl font-bold">{metrics.totalConversions.toLocaleString()}</p>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <p className="font-semibold">Avg. Session Duration</p>
                <p className="text-2xl font-bold">{Math.floor(metrics.avgSessionDuration / 60)}m {Math.floor(metrics.avgSessionDuration % 60)}s</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4">
                <p className="font-semibold">Data Points</p>
                <p className="text-2xl font-bold">{filteredData.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
