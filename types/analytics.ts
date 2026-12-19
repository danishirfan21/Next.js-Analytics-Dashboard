export type TrafficSource = 'organic' | 'paid' | 'social' | 'direct' | 'referral'
export type UserType = 'new' | 'returning' | 'premium'

export interface AnalyticsData {
  id: string
  date: string
  pageViews: number
  sessions?: number
  bouncedSessions?: number
  totalSessionDuration?: number
  conversions: number
  revenue: number
  source: TrafficSource
  userType: UserType
  visitorIds?: string[]
  uniqueVisitors: number
  bounceRate: number
  avgSessionDuration: number
}

export interface AnalyticsFilters {
  startDate: Date | null
  endDate: Date | null
  userType: UserType | 'all'
  source: TrafficSource | 'all'
}

export interface AggregatedMetrics {
  totalPageViews: number
  totalVisitors: number
  totalSessions: number
  avgBounceRate: number
  avgSessionDuration: number
  totalRevenue: number
  totalConversions: number
  eventsPerVisitor: number
  revenuePerVisitor: number
}

export interface ReportRow extends AggregatedMetrics { name: string }
export interface ChartDataPoint { name: string; value: number; label?: string }
export interface LineChartDataPoint { date: string; pageViews: number; visitors: number }
export interface PieChartDataPoint { name: string; value: number; fill: string }
export interface ChartProps { data: ChartDataPoint[]; title: string; className?: string }
export interface LineChartProps { data: LineChartDataPoint[]; title: string; className?: string }
export interface PieChartProps { data: PieChartDataPoint[]; title: string; className?: string }
export interface FilterPanelProps { filters: AnalyticsFilters; onFilterChange: (filters: AnalyticsFilters) => void }
export interface MetricCardProps { title: string; value: string | number; change?: number; icon?: React.ReactNode }
export type TrendMetric = 'traffic' | 'bounce' | 'duration' | 'conversions'
export type Granularity = 'daily' | 'weekly'
export interface TrendPoint { label: string; date: string; pageViews: number; visitors: number; bounceRate: number | null; avgSessionDuration: number | null; conversions: number }
