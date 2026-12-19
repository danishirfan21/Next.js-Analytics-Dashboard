import { render, screen } from '@testing-library/react'
import TraceDashboard from '@/components/trace/TraceDashboard'
import { aggregateTrend, filterAnalyticsData } from '@/lib/analyticsApi'

let mockSearch = ''
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(mockSearch),
}))
jest.mock('@/lib/analyticsApi', () => {
  const actual = jest.requireActual('@/lib/analyticsApi')
  return { ...actual, filterAnalyticsData: jest.fn(actual.filterAnalyticsData), aggregateTrend: jest.fn(actual.aggregateTrend) }
})
jest.mock('@/components/trace/InteractiveTrendChart', () => () => <div>Trend</div>)
jest.mock('@/components/DarkModeToggle', () => () => null)

it('reuses reporting computations for equivalent URL parameters and updates on changes', () => {
  mockSearch = ''
  jest.clearAllMocks()
  const { rerender } = render(<TraceDashboard screen="overview" />)
  expect(filterAnalyticsData).toHaveBeenCalledTimes(1)
  expect(aggregateTrend).toHaveBeenCalledTimes(1)
  rerender(<TraceDashboard screen="overview" />)
  expect(filterAnalyticsData).toHaveBeenCalledTimes(1)
  expect(aggregateTrend).toHaveBeenCalledTimes(1)
  mockSearch = 'customer=new'
  rerender(<TraceDashboard screen="overview" />)
  expect(filterAnalyticsData).toHaveBeenCalledTimes(2)
  expect(aggregateTrend).toHaveBeenCalledTimes(2)
  expect(screen.getByText('52,347')).toBeInTheDocument()
})
