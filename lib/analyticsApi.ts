import { AnalyticsData, AnalyticsFilters, AggregatedMetrics, Granularity, ReportRow, TrendPoint, TrafficSource, UserType } from '@/types/analytics'
import { mockAnalyticsData } from './mockData'
import { dateOnly } from './reportDates'

export const sourceLabels: Record<TrafficSource, string> = { organic: 'Organic search', paid: 'Paid search', social: 'Social', direct: 'Direct', referral: 'Referral' }
export const segmentLabels: Record<UserType, string> = { new: 'New', returning: 'Returning', premium: 'Premium' }
export async function fetchAnalyticsData(): Promise<AnalyticsData[]> { return mockAnalyticsData }
export function hasInvalidDateRange(filters: AnalyticsFilters) {
  const start = filters.startDate && dateOnly(filters.startDate)
  const end = filters.endDate && dateOnly(filters.endDate)
  return Boolean((filters.startDate && !start) || (filters.endDate && !end) || (start && end && start > end))
}

export function filterAnalyticsData(data: AnalyticsData[], filters: AnalyticsFilters) {
  if (hasInvalidDateRange(filters)) return []
  const start = filters.startDate ? dateOnly(filters.startDate) : null
  const end = filters.endDate ? dateOnly(filters.endDate) : null
  return data.filter((item) => (!start || item.date >= start) && (!end || item.date <= end) && (filters.userType === 'all' || item.userType === filters.userType) && (filters.source === 'all' || item.source === filters.source))
}

export function aggregateMetrics(data: AnalyticsData[]): AggregatedMetrics {
  const visitors = new Set(data.flatMap((item) => item.visitorIds ?? Array.from({ length: item.uniqueVisitors }, (_, index) => `${item.id}-${index}`)))
  const total = data.reduce((sum, item) => { const sessions = item.sessions ?? item.uniqueVisitors; const bounced = item.bouncedSessions ?? sessions * item.bounceRate; const duration = item.totalSessionDuration ?? sessions * item.avgSessionDuration; return { pageViews: sum.pageViews + item.pageViews, sessions: sum.sessions + sessions, bounced: sum.bounced + bounced, duration: sum.duration + duration, revenue: sum.revenue + item.revenue, conversions: sum.conversions + item.conversions } }, { pageViews: 0, sessions: 0, bounced: 0, duration: 0, revenue: 0, conversions: 0 })
  return { totalPageViews: total.pageViews, totalVisitors: visitors.size, totalSessions: total.sessions, avgBounceRate: total.sessions ? total.bounced / total.sessions : 0, avgSessionDuration: total.sessions ? total.duration / total.sessions : 0, totalRevenue: total.revenue, totalConversions: total.conversions, eventsPerVisitor: visitors.size ? total.conversions / visitors.size : 0, revenuePerVisitor: visitors.size ? total.revenue / visitors.size : 0 }
}

function grouped<T extends string>(data: AnalyticsData[], values: readonly T[], key: 'source' | 'userType', labels: Record<T, string>): ReportRow[] { return values.map((value) => ({ name: labels[value], ...aggregateMetrics(data.filter((item) => item[key] === value)) })) }
export function aggregateByChannel(data: AnalyticsData[]) { return grouped(data, Object.keys(sourceLabels) as TrafficSource[], 'source', sourceLabels) }
export function aggregateBySegment(data: AnalyticsData[]) { return grouped(data, Object.keys(segmentLabels) as UserType[], 'userType', segmentLabels) }
function weekKey(date: string) { const value = new Date(`${date}T00:00:00Z`); const weekday = value.getUTCDay() || 7; value.setUTCDate(value.getUTCDate() - weekday + 1); return value.toISOString().slice(0, 10) }
export function aggregateTrend(data: AnalyticsData[], granularity: Granularity = 'daily'): TrendPoint[] {
  const buckets = new Map<string, AnalyticsData[]>()
  data.forEach((item) => { const key = granularity === 'daily' ? item.date : weekKey(item.date); buckets.set(key, [...(buckets.get(key) ?? []), item]) })
  return Array.from(buckets.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, records]) => { const metrics = aggregateMetrics(records); const printable = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)); return { date, label: granularity === 'daily' ? printable : `Week of ${printable}`, pageViews: metrics.totalPageViews, visitors: metrics.totalVisitors, bounceRate: metrics.totalSessions ? metrics.avgBounceRate : null, avgSessionDuration: metrics.totalSessions ? metrics.avgSessionDuration : null, conversions: metrics.totalConversions } })
}
