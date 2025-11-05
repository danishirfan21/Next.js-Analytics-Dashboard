import { AnalyticsData, AnalyticsFilters, AggregatedMetrics } from '@/types/analytics'
import { mockAnalyticsData } from './mockData'
import { isAfter, isBefore, parseISO } from 'date-fns'

/**
 * Simulates API call to fetch analytics data
 * In production, replace with actual API endpoint
 */
export async function fetchAnalyticsData(): Promise<AnalyticsData[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 100))

  return mockAnalyticsData
}

/**
 * Filter analytics data based on user-selected filters
 */
export function filterAnalyticsData(
  data: AnalyticsData[],
  filters: AnalyticsFilters
): AnalyticsData[] {
  return data.filter((item) => {
    // Date range filter
    if (filters.startDate) {
      const itemDate = parseISO(item.date)
      if (isBefore(itemDate, filters.startDate)) return false
    }

    if (filters.endDate) {
      const itemDate = parseISO(item.date)
      if (isAfter(itemDate, filters.endDate)) return false
    }

    // User type filter
    if (filters.userType !== 'all' && item.userType !== filters.userType) {
      return false
    }

    // Source filter
    if (filters.source !== 'all' && item.source !== filters.source) {
      return false
    }

    return true
  })
}

/**
 * Aggregate analytics data to calculate summary metrics
 */
export function aggregateMetrics(data: AnalyticsData[]): AggregatedMetrics {
  if (data.length === 0) {
    return {
      totalPageViews: 0,
      totalVisitors: 0,
      avgBounceRate: 0,
      avgSessionDuration: 0,
      totalRevenue: 0,
      totalConversions: 0,
    }
  }

  const totals = data.reduce(
    (acc, item) => ({
      pageViews: acc.pageViews + item.pageViews,
      visitors: acc.visitors + item.uniqueVisitors,
      bounceRate: acc.bounceRate + item.bounceRate,
      sessionDuration: acc.sessionDuration + item.avgSessionDuration,
      revenue: acc.revenue + item.revenue,
      conversions: acc.conversions + item.conversions,
    }),
    {
      pageViews: 0,
      visitors: 0,
      bounceRate: 0,
      sessionDuration: 0,
      revenue: 0,
      conversions: 0,
    }
  )

  return {
    totalPageViews: totals.pageViews,
    totalVisitors: totals.visitors,
    avgBounceRate: totals.bounceRate / data.length,
    avgSessionDuration: totals.sessionDuration / data.length,
    totalRevenue: totals.revenue,
    totalConversions: totals.conversions,
  }
}
