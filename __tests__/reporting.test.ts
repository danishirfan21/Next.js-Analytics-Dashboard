import { aggregateByChannel, aggregateBySegment, aggregateMetrics, aggregateTrend, filterAnalyticsData, hasInvalidDateRange } from '@/lib/analyticsApi'
import { parseReportDate, invalidDateParameters } from '@/lib/reportDates'
import { barPercent, formatCurrency, formatDuration, formatEventsPerVisitor, formatReportMetric, formatRevenuePerVisitor } from '@/lib/reportFormatting'
import { AnalyticsData } from '@/types/analytics'

const rows: AnalyticsData[] = [
  { id: 'a', date: '2025-01-05', source: 'organic', userType: 'new', visitorIds: ['a', 'b'], uniqueVisitors: 2, pageViews: 10, sessions: 2, bouncedSessions: 1, totalSessionDuration: 120, bounceRate: .5, avgSessionDuration: 60, conversions: 3, revenue: 4 },
  { id: 'b', date: '2025-01-06', source: 'paid', userType: 'returning', visitorIds: ['a', 'c'], uniqueVisitors: 2, pageViews: 20, sessions: 6, bouncedSessions: 1, totalSessionDuration: 720, bounceRate: 1/6, avgSessionDuration: 120, conversions: 1, revenue: 8 },
  { id: 'c', date: '2025-01-08', source: 'paid', userType: 'returning', visitorIds: ['c'], uniqueVisitors: 1, pageViews: 5, sessions: 2, bouncedSessions: 0, totalSessionDuration: 180, bounceRate: 0, avgSessionDuration: 90, conversions: 2, revenue: 3 },
]
const filters = { startDate: null, endDate: null, userType: 'all' as const, source: 'all' as const }

it('rejects malformed, impossible and reversed UTC dates safely', () => {
  for (const value of ['2025-02-30', '2025-13-01', 'abc', '', '2025-1-01']) {
    expect(parseReportDate(value)).toBeNull()
    expect(invalidDateParameters(new URLSearchParams({ start: value }))).toBe(true)
  }
  expect(invalidDateParameters(new URLSearchParams())).toBe(false)
  expect(parseReportDate('2024-02-29')?.toISOString()).toBe('2024-02-29T00:00:00.000Z')
  const reversed = { ...filters, startDate: new Date('2025-01-08'), endDate: new Date('2025-01-05') }
  expect(hasInvalidDateRange(reversed)).toBe(true)
  expect(filterAnalyticsData(rows, reversed)).toEqual([])
  expect(filterAnalyticsData(rows, { ...filters, startDate: new Date(NaN) })).toEqual([])
})

it('includes both date boundaries', () => {
  expect(filterAnalyticsData(rows, { ...filters, startDate: new Date('2025-01-05'), endDate: new Date('2025-01-06') }).map(r => r.id)).toEqual(['a', 'b'])
})

it('deduplicates visitors and weights session metrics, counting repeat conversion events', () => {
  expect(aggregateMetrics(rows)).toEqual({
    totalPageViews: 35, totalVisitors: 3, totalSessions: 10,
    avgBounceRate: .2, avgSessionDuration: 102, totalRevenue: 15,
    totalConversions: 6, eventsPerVisitor: 2, revenuePerVisitor: 5,
  })
  expect(formatReportMetric(aggregateMetrics([]).eventsPerVisitor, formatEventsPerVisitor, 0)).toBe('—')
})

it('reconciles additive totals and deduplicates partial Monday-based weeks', () => {
  const channels = aggregateByChannel(rows)
  const segments = aggregateBySegment(rows)
  expect(channels.find(r => r.name === 'Paid search')).toMatchObject({ totalRevenue: 11, totalVisitors: 2, totalConversions: 3 })
  expect(segments.find(r => r.name === 'Returning')).toMatchObject({ totalPageViews: 25, totalRevenue: 11 })
  const daily = aggregateTrend(rows)
  expect(daily.map(r => [r.date, r.visitors])).toEqual([['2025-01-05', 2], ['2025-01-06', 2], ['2025-01-08', 1]])
  const weekly = aggregateTrend(rows, 'weekly')
  expect(weekly.map(r => [r.date, r.pageViews, r.visitors, r.conversions])).toEqual([
    ['2024-12-30', 10, 2, 3], ['2025-01-06', 25, 2, 3],
  ])
  expect(weekly[1].bounceRate).toBeCloseTo(1/8)
  expect(weekly[1].avgSessionDuration).toBe(112.5)
})

it('formats currency, event ratios, duration rollover and unavailable values', () => {
  expect(formatCurrency(1234.5)).toBe('$1,234.50')
  expect(formatRevenuePerVisitor(.87)).toBe('$0.87')
  expect(formatEventsPerVisitor(2)).toBe('2.00')
  expect(formatDuration(119.6)).toBe('2m 0s')
  expect(formatReportMetric(0, String)).toBe('0')
  expect(formatReportMetric(Infinity, String)).toBe('—')
  expect(barPercent(0, 10)).toBe(0)
  expect(barPercent(5, 10)).toBe(50)
  expect(barPercent(0, 0)).toBe(0)
  expect(aggregateTrend([])).toEqual([])
})
