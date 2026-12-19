import { fireEvent, render, screen } from '@testing-library/react'
import { ReportingState, ReportingSkeleton } from '@/components/trace/ReportingState'
import { aggregateMetrics, aggregateTrend, filterAnalyticsData } from '@/lib/analyticsApi'
import { mockAnalyticsData } from '@/lib/mockData'
import { formatReportMetric } from '@/lib/reportFormatting'
import ReportError from '@/app/error'

const replace = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/customers',
  useSearchParams: () => new URLSearchParams('start=2026-01-01&channel=paid'),
}))

it('recovers from an empty selection by clearing reporting filters', () => {
  render(<ReportingState dateOnly title="No customer segment data" />)
  expect(screen.getByRole('status')).toHaveTextContent('No data in date range')
  fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
  expect(replace).toHaveBeenCalledWith('/customers', { scroll: false })
})

it('distinguishes invalid ranges and announces loading', () => {
  const { rerender } = render(<ReportingState kind="invalid" title="" />)
  expect(screen.getByRole('alert')).toHaveTextContent('end date on or after the start date')
  rerender(<ReportingSkeleton />)
  expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
})

it('offers a retry and a return link from the report error boundary', () => {
  const reset = jest.fn()
  render(<ReportError error={new Error('Report unavailable')} reset={reset} />)
  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(reset).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('link', { name: 'Return to Overview' })).toHaveAttribute('href', '/')
})

it('handles empty records and genuine zero revenue without inventing trends', () => {
  const filters = { startDate: new Date('2026-01-01'), endDate: new Date('2026-01-31'), userType: 'all' as const, source: 'all' as const }
  expect(filterAnalyticsData(mockAnalyticsData, filters)).toEqual([])
  expect(aggregateTrend([])).toEqual([])
  const zeroRevenue = [{ ...mockAnalyticsData[0], revenue: 0, conversions: 0 }]
  expect(aggregateMetrics(zeroRevenue).totalRevenue).toBe(0)
  expect(aggregateTrend(zeroRevenue)).toHaveLength(1)
  expect(Number.isFinite(aggregateMetrics([]).eventsPerVisitor)).toBe(true)
  expect(formatReportMetric(0, String, 10)).toBe('0')
  expect(formatReportMetric(0, String, 0)).toBe('—')
  expect(formatReportMetric(undefined, String)).toBe('—')
  expect(formatReportMetric(Infinity, String)).toBe('—')
})
