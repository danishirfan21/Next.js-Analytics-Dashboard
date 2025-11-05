import { AnalyticsData, TrafficSource, UserType } from '@/types/analytics'
import { subDays, format } from 'date-fns'

const sources: TrafficSource[] = ['organic', 'paid', 'social', 'direct', 'referral']
const userTypes: UserType[] = ['new', 'returning', 'premium']

// Generate mock analytics data for the past 30 days
export function generateMockAnalyticsData(days: number = 30): AnalyticsData[] {
  const data: AnalyticsData[] = []

  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(new Date(), i)
    const dateStr = format(date, 'yyyy-MM-dd')

    // Generate multiple entries per day for different sources and user types
    sources.forEach((source) => {
      userTypes.forEach((userType) => {
        const baseMultiplier = source === 'organic' ? 1.5 : 1
        const userMultiplier = userType === 'premium' ? 1.2 : userType === 'returning' ? 1.1 : 1

        data.push({
          id: `${dateStr}-${source}-${userType}`,
          date: dateStr,
          pageViews: Math.floor(Math.random() * 1000 * baseMultiplier * userMultiplier) + 500,
          uniqueVisitors: Math.floor(Math.random() * 500 * baseMultiplier * userMultiplier) + 200,
          bounceRate: Math.random() * 0.4 + 0.3, // 30-70%
          avgSessionDuration: Math.floor(Math.random() * 300) + 60, // 60-360 seconds
          conversions: Math.floor(Math.random() * 50 * userMultiplier) + 10,
          revenue: Math.floor(Math.random() * 5000 * userMultiplier) + 1000,
          source,
          userType,
        })
      })
    })
  }

  return data
}

export const mockAnalyticsData = generateMockAnalyticsData()
