import { fetchAnalyticsData } from '@/lib/analyticsApi'
import DashboardClient from '@/components/DashboardClient'

/**
 * Server Component - fetches data at build time or on each request
 * This enables SSR for better SEO and initial page load performance
 */
export default async function HomePage() {
  // Fetch analytics data on the server
  const analyticsData = await fetchAnalyticsData()

  return <DashboardClient initialData={analyticsData} />
}

// Revalidate every hour (3600 seconds)
export const revalidate = 3600
