import { render, screen } from '@testing-library/react'
import MetricCard from '@/components/MetricCard'

describe('MetricCard', () => {
  it('renders the metric title and value', () => {
    render(<MetricCard title="Total Views" value={1234} />)

    expect(screen.getByText('Total Views')).toBeInTheDocument()
    expect(screen.getByText('1,234')).toBeInTheDocument()
  })

  it('displays positive change with green color', () => {
    render(<MetricCard title="Revenue" value="$5000" change={15.5} />)

    const changeElement = screen.getByText(/15.5%/)
    expect(changeElement).toBeInTheDocument()
    expect(changeElement).toHaveClass('text-green-600')
    expect(screen.getByText(/↑/)).toBeInTheDocument()
  })

  it('displays negative change with red color', () => {
    render(<MetricCard title="Bounce Rate" value="45%" change={-3.2} />)

    const changeElement = screen.getByText(/3.2%/)
    expect(changeElement).toBeInTheDocument()
    expect(changeElement).toHaveClass('text-red-600')
    expect(screen.getByText(/↓/)).toBeInTheDocument()
  })

  it('does not display change when not provided', () => {
    render(<MetricCard title="Sessions" value={500} />)

    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it('formats numeric values with locale string', () => {
    render(<MetricCard title="Users" value={1234567} />)

    expect(screen.getByText('1,234,567')).toBeInTheDocument()
  })

  it('displays string values as-is', () => {
    render(<MetricCard title="Conversion Rate" value="2.5%" />)

    expect(screen.getByText('2.5%')).toBeInTheDocument()
  })
})
