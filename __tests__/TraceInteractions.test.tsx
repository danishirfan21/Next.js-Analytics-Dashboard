import { fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import DateRangePicker from '@/components/trace/DateRangePicker'
import MobileFilters from '@/components/trace/MobileFilters'
import InteractiveTrendChart from '@/components/trace/InteractiveTrendChart'
import { DataTable } from '@/components/trace/TraceDashboard'
import { aggregateMetrics } from '@/lib/analyticsApi'

const replace = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/customers',
  useSearchParams: () => new URLSearchParams('customer=new'),
}))
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Line: ({ name }: { name: string }) => <span data-testid="series">{name}</span>,
  CartesianGrid: () => null, XAxis: () => null, YAxis: () => null, Tooltip: () => null,
}))

const filters = { startDate: new Date('2025-01-01'), endDate: new Date('2025-01-31'), userType: 'new' as const, source: 'all' as const }
beforeEach(() => { replace.mockClear() })

it('applies a desktop preset while retaining other filters and dismisses with Escape', async () => {
  render(<DateRangePicker filters={filters} />)
  const trigger = screen.getByRole('button', { name: /2025-01-01/ })
  fireEvent.click(trigger)
  fireEvent.click(screen.getByRole('button', { name: 'Last 7 days' }))
  fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
  expect(replace).toHaveBeenCalledWith('/customers?customer=new&start=2025-01-25&end=2025-01-31', { scroll: false })
  fireEvent.click(trigger)
  fireEvent.keyDown(document, { key: 'Escape' })
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(screen.queryByLabelText('Choose date range')).not.toBeInTheDocument()
})

it('discards mobile drafts on cancel and rejects reversed dates', () => {
  render(<MobileFilters filters={filters} />)
  fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
  const dialog = screen.getByRole('dialog')
  fireEvent.change(within(dialog).getByLabelText('Start date'), { target: { value: '2025-02-01' } })
  expect(within(dialog).getByRole('button', { name: 'Apply filters' })).toBeDisabled()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
  expect(replace).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
  expect(screen.getByLabelText('Start date')).toHaveValue('2025-01-01')
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
  fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }))
  expect(replace).toHaveBeenCalledWith(expect.stringContaining('start=2025-01-01'), { scroll: false })
})

it('restores focus to the control that opened mobile filters', async () => {
  render(<><button onClick={() => document.dispatchEvent(new Event('trace:open-filters'))}>Filter summary</button><MobileFilters filters={filters} /></>)
  const summary = screen.getByRole('button', { name: 'Filter summary' })
  summary.focus()
  fireEvent.click(summary)
  fireEvent.keyDown(document, { key: 'Escape' })
  await waitFor(() => expect(summary).toHaveFocus())
})

it('toggles series and pins an accessible readout', () => {
  const data = [{ date: '2025-01-01', label: 'Jan 1', pageViews: 20, visitors: 5, bounceRate: .2, avgSessionDuration: 60, conversions: 2 }]
  render(<InteractiveTrendChart data={data} series={[{ key: 'pageViews', name: 'Page views', color: 'olive' }, { key: 'visitors', name: 'Visitors', color: 'purple' }]} />)
  fireEvent.click(screen.getByRole('button', { name: 'Visitors' }))
  expect(screen.getByRole('button', { name: 'Visitors' })).toHaveAttribute('aria-pressed', 'false')
  fireEvent.click(screen.getByRole('button', { name: 'Inspect first point' }))
  expect(screen.getByRole('status', { name: 'Pinned chart value' })).toHaveTextContent('Page views: 20')
  fireEvent.click(screen.getByRole('button', { name: 'Unpin' }))
  expect(screen.queryByRole('status', { name: 'Pinned chart value' })).not.toBeInTheDocument()
})

it('sorts numeric table values and exposes expandable rows', () => {
  const base = aggregateMetrics([])
  render(<DataTable title="Segments" headers={[[ 'Name', 'name', r => r.name ], [ 'Revenue', 'totalRevenue', r => String(r.totalRevenue) ]]} rows={[{ ...base, name: 'A', totalRevenue: 9 }, { ...base, name: 'B', totalRevenue: 100 }]} />)
  fireEvent.click(screen.getByRole('button', { name: /Revenue/ }))
  expect(screen.getByRole('columnheader', { name: /Revenue/ })).toHaveAttribute('aria-sort', 'ascending')
  fireEvent.click(screen.getByRole('button', { name: /Revenue/ }))
  expect(screen.getByRole('columnheader', { name: /Revenue/ })).toHaveAttribute('aria-sort', 'descending')
  const summary = screen.getByText('B', { selector: 'summary' })
  fireEvent.click(summary)
  expect(summary.parentElement).toHaveAttribute('open')
})
