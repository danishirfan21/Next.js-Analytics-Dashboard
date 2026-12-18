import { filterAnalyticsData, aggregateMetrics } from '@/lib/analyticsApi'
import { AnalyticsData, AnalyticsFilters } from '@/types/analytics'

describe('analyticsApi', () => {
  const mockData: AnalyticsData[] = [
    {
      id: '1',
      date: '2024-01-15',
      pageViews: 1000,
      uniqueVisitors: 500,
      bounceRate: 0.45,
      avgSessionDuration: 180,
      conversions: 50,
      revenue: 2500,
      source: 'organic',
      userType: 'new',
    },
    {
      id: '2',
      date: '2024-01-16',
      pageViews: 1200,
      uniqueVisitors: 600,
      bounceRate: 0.40,
      avgSessionDuration: 200,
      conversions: 60,
      revenue: 3000,
      source: 'paid',
      userType: 'returning',
    },
    {
      id: '3',
      date: '2024-01-17',
      pageViews: 800,
      uniqueVisitors: 400,
      bounceRate: 0.50,
      avgSessionDuration: 150,
      conversions: 40,
      revenue: 2000,
      source: 'social',
      userType: 'premium',
    },
  ]

  describe('filterAnalyticsData', () => {
    it('returns all data when no filters are applied', () => {
      const filters: AnalyticsFilters = {
        startDate: null,
        endDate: null,
        userType: 'all',
        source: 'all',
      }

      const result = filterAnalyticsData(mockData, filters)
      expect(result).toHaveLength(3)
    })

    it('filters by user type', () => {
      const filters: AnalyticsFilters = {
        startDate: null,
        endDate: null,
        userType: 'premium',
        source: 'all',
      }

      const result = filterAnalyticsData(mockData, filters)
      expect(result).toHaveLength(1)
      expect(result[0].userType).toBe('premium')
    })

    it('filters by source', () => {
      const filters: AnalyticsFilters = {
        startDate: null,
        endDate: null,
        userType: 'all',
        source: 'organic',
      }

      const result = filterAnalyticsData(mockData, filters)
      expect(result).toHaveLength(1)
      expect(result[0].source).toBe('organic')
    })

    it('filters by start date', () => {
      const filters: AnalyticsFilters = {
        startDate: new Date('2024-01-16'),
        endDate: null,
        userType: 'all',
        source: 'all',
      }

      const result = filterAnalyticsData(mockData, filters)
      expect(result).toHaveLength(2)
      expect(result.every((item) => item.date >= '2024-01-16')).toBe(true)
    })

    it('filters by end date', () => {
      const filters: AnalyticsFilters = {
        startDate: null,
        endDate: new Date('2024-01-16'),
        userType: 'all',
        source: 'all',
      }

      const result = filterAnalyticsData(mockData, filters)
      expect(result).toHaveLength(2)
      expect(result.every((item) => item.date <= '2024-01-16')).toBe(true)
    })

    it('combines multiple filters', () => {
      const filters: AnalyticsFilters = {
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-01-16'),
        userType: 'returning',
        source: 'paid',
      }

      const result = filterAnalyticsData(mockData, filters)
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('2')
    })
  })

  describe('aggregateMetrics', () => {
    it('calculates correct totals and averages', () => {
      const result = aggregateMetrics(mockData)

      expect(result.totalPageViews).toBe(3000)
      expect(result.totalVisitors).toBe(1500)
      expect(result.totalRevenue).toBe(7500)
      expect(result.totalConversions).toBe(150)
      // Weighted by sessions: (225 + 240 + 200) / (500 + 600 + 400)
      expect(result.avgBounceRate).toBeCloseTo(665 / 1500, 2)
      expect(result.avgSessionDuration).toBeCloseTo(180, 2)
    })

    it('returns zeros for empty data', () => {
      const result = aggregateMetrics([])

      expect(result.totalPageViews).toBe(0)
      expect(result.totalVisitors).toBe(0)
      expect(result.avgBounceRate).toBe(0)
      expect(result.avgSessionDuration).toBe(0)
      expect(result.totalRevenue).toBe(0)
      expect(result.totalConversions).toBe(0)
    })

    it('handles single data point correctly', () => {
      const result = aggregateMetrics([mockData[0]])

      expect(result.totalPageViews).toBe(1000)
      expect(result.totalVisitors).toBe(500)
      expect(result.avgBounceRate).toBe(0.45)
      expect(result.avgSessionDuration).toBe(180)
    })
  })
})
