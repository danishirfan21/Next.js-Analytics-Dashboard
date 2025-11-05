// Core Analytics Data Types
export interface AnalyticsData {
  id: string
  date: string
  pageViews: number
  uniqueVisitors: number
  bounceRate: number
  avgSessionDuration: number
  conversions: number
  revenue: number
  source: TrafficSource
  userType: UserType
}

export type TrafficSource = 'organic' | 'paid' | 'social' | 'direct' | 'referral'
export type UserType = 'new' | 'returning' | 'premium'

// Chart Data Types
export interface ChartDataPoint {
  name: string
  value: number
  label?: string
}

export interface LineChartDataPoint {
  date: string
  pageViews: number
  visitors: number
}

export interface PieChartDataPoint {
  name: string
  value: number
  fill: string
}

// Filter Types
export interface AnalyticsFilters {
  startDate: Date | null
  endDate: Date | null
  userType: UserType | 'all'
  source: TrafficSource | 'all'
}

// Aggregated Analytics Types
export interface AggregatedMetrics {
  totalPageViews: number
  totalVisitors: number
  avgBounceRate: number
  avgSessionDuration: number
  totalRevenue: number
  totalConversions: number
}

// Component Props Types
export interface ChartProps {
  data: ChartDataPoint[]
  title: string
  className?: string
}

export interface LineChartProps {
  data: LineChartDataPoint[]
  title: string
  className?: string
}

export interface PieChartProps {
  data: PieChartDataPoint[]
  title: string
  className?: string
}

export interface FilterPanelProps {
  filters: AnalyticsFilters
  onFilterChange: (filters: AnalyticsFilters) => void
}

export interface MetricCardProps {
  title: string
  value: string | number
  change?: number
  icon?: React.ReactNode
}
