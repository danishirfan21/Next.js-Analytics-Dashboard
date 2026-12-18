import { AnalyticsData, TrafficSource, UserType } from '@/types/analytics'

const sources: TrafficSource[] = ['organic', 'paid', 'social', 'direct', 'referral']
const userTypes: UserType[] = ['new', 'returning', 'premium']
const sourceWeight: Record<TrafficSource, number> = { organic: 1.35, paid: 0.78, social: 0.62, direct: 1, referral: 0.5 }
const segmentWeight: Record<UserType, number> = { new: 1.2, returning: 0.85, premium: 0.38 }

function hash(value: string) { return Array.from(value).reduce((total, character) => ((total << 5) - total + character.charCodeAt(0)) | 0, 0) >>> 0 }
function isoDate(day: number) { return `2025-01-${String(day).padStart(2, '0')}` }

/** Reproducible January facts. Visitor IDs allow correct period-level deduplication. */
export function generateMockAnalyticsData(days = 31): AnalyticsData[] {
  const records: AnalyticsData[] = []
  for (let day = 1; day <= days; day += 1) {
    for (const source of sources) for (const userType of userTypes) {
      const key = `${day}-${source}-${userType}`
      const variation = hash(key) % 19
      const poolSize = Math.round(180 * sourceWeight[source] * segmentWeight[userType])
      const visitorCount = Math.max(8, Math.round(poolSize * (0.33 + variation / 100)))
      const visitorIds = Array.from({ length: visitorCount }, (_, index) => `${source}-${userType}-${(index + day * 11) % poolSize}`)
      const sessions = visitorCount + Math.round(visitorCount * (0.12 + (variation % 4) / 100))
      const bounceRate = 0.27 + (variation % 14) / 100 + (source === 'social' ? 0.06 : 0)
      const bouncedSessions = Math.round(sessions * bounceRate)
      const averageDuration = 168 + variation * 3 + (userType === 'premium' ? 48 : 0)
      const conversions = Math.max(1, Math.round(visitorCount * (0.026 + (userType === 'premium' ? 0.026 : userType === 'returning' ? 0.012 : 0))))
      records.push({ id: key, date: isoDate(day), pageViews: sessions * (3 + variation % 3), sessions, bouncedSessions, totalSessionDuration: sessions * averageDuration, conversions, revenue: conversions * (userType === 'premium' ? 158 : userType === 'returning' ? 96 : 62), source, userType, visitorIds, uniqueVisitors: visitorIds.length, bounceRate: bouncedSessions / sessions, avgSessionDuration: averageDuration })
    }
  }
  return records
}

export const mockAnalyticsData = generateMockAnalyticsData()
