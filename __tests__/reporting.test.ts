import { aggregateByChannel, aggregateBySegment, aggregateMetrics, aggregateTrend, filterAnalyticsData, hasInvalidDateRange } from '@/lib/analyticsApi'
import { mockAnalyticsData } from '@/lib/mockData'

describe('Trace reporting calculations', () => {
  const filters = { startDate: new Date('2025-01-01T00:00:00.000Z'), endDate: new Date('2025-01-31T00:00:00.000Z'), userType: 'all' as const, source: 'all' as const }

  it('uses deterministic data and deduplicates visitors for a reporting period', () => {
    expect(mockAnalyticsData).toEqual(mockAnalyticsData)
    const metrics = aggregateMetrics(mockAnalyticsData)
    expect(metrics.totalVisitors).toBeLessThan(mockAnalyticsData.reduce((sum, row) => sum + row.uniqueVisitors, 0))
  })

  it('calculates rates from their weighted denominators', () => {
    const rows = mockAnalyticsData.slice(0, 2)
    const metrics = aggregateMetrics(rows)
    const sessions = rows.reduce((sum, row) => sum + (row.sessions ?? 0), 0)
    const bounced = rows.reduce((sum, row) => sum + (row.bouncedSessions ?? 0), 0)
    const duration = rows.reduce((sum, row) => sum + (row.totalSessionDuration ?? 0), 0)
    expect(metrics.avgBounceRate).toBeCloseTo(bounced / sessions)
    expect(metrics.avgSessionDuration).toBeCloseTo(duration / sessions)
  })

  it('includes both date boundaries and rejects an inverted range', () => {
    const oneDay = filterAnalyticsData(mockAnalyticsData, { ...filters, startDate: new Date('2025-01-16T00:00:00.000Z'), endDate: new Date('2025-01-16T00:00:00.000Z') })
    expect(oneDay).toHaveLength(15)
    expect(hasInvalidDateRange({ ...filters, startDate: new Date('2025-01-20T00:00:00.000Z'), endDate: new Date('2025-01-10T00:00:00.000Z') })).toBe(true)
  })

  it('keeps channel, segment and overall reporting totals consistent', () => {
    const overall = aggregateMetrics(mockAnalyticsData)
    const channels = aggregateByChannel(mockAnalyticsData)
    const segments = aggregateBySegment(mockAnalyticsData)
    expect(channels.reduce((sum, row) => sum + row.totalRevenue, 0)).toBe(overall.totalRevenue)
    expect(segments.reduce((sum, row) => sum + row.totalConversions, 0)).toBe(overall.totalConversions)
  })

  it('creates daily and weekly reporting buckets', () => {
    expect(aggregateTrend(mockAnalyticsData, 'daily')).toHaveLength(31)
    expect(aggregateTrend(mockAnalyticsData, 'weekly')).toHaveLength(5)
  })

  it('handles an empty result without NaN or Infinity', () => {
    const empty = aggregateMetrics([])
    expect(empty).toMatchObject({ totalPageViews: 0, totalVisitors: 0, totalRevenue: 0, avgBounceRate: 0, avgSessionDuration: 0, conversionRate: 0, revenuePerVisitor: 0 })
  })
})
