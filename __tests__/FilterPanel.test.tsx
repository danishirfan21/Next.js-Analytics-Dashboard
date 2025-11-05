import { render, screen, fireEvent } from '@testing-library/react'
import FilterPanel from '@/components/FilterPanel'
import { AnalyticsFilters } from '@/types/analytics'

describe('FilterPanel', () => {
  const mockOnFilterChange = jest.fn()

  const defaultFilters: AnalyticsFilters = {
    startDate: null,
    endDate: null,
    userType: 'all',
    source: 'all',
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders all filter inputs', () => {
    render(<FilterPanel filters={defaultFilters} onFilterChange={mockOnFilterChange} />)

    expect(screen.getByLabelText(/start date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/end date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/user type/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/traffic source/i)).toBeInTheDocument()
  })

  it('calls onFilterChange when start date is changed', () => {
    render(<FilterPanel filters={defaultFilters} onFilterChange={mockOnFilterChange} />)

    const startDateInput = screen.getByLabelText(/start date/i) as HTMLInputElement
    fireEvent.change(startDateInput, { target: { value: '2024-01-01' } })

    expect(mockOnFilterChange).toHaveBeenCalledWith({
      ...defaultFilters,
      startDate: expect.any(Date),
    })
  })

  it('calls onFilterChange when user type is changed', () => {
    render(<FilterPanel filters={defaultFilters} onFilterChange={mockOnFilterChange} />)

    const userTypeSelect = screen.getByLabelText(/user type/i) as HTMLSelectElement
    fireEvent.change(userTypeSelect, { target: { value: 'premium' } })

    expect(mockOnFilterChange).toHaveBeenCalledWith({
      ...defaultFilters,
      userType: 'premium',
    })
  })

  it('calls onFilterChange when traffic source is changed', () => {
    render(<FilterPanel filters={defaultFilters} onFilterChange={mockOnFilterChange} />)

    const sourceSelect = screen.getByLabelText(/traffic source/i) as HTMLSelectElement
    fireEvent.change(sourceSelect, { target: { value: 'organic' } })

    expect(mockOnFilterChange).toHaveBeenCalledWith({
      ...defaultFilters,
      source: 'organic',
    })
  })

  it('displays current filter values', () => {
    const filtersWithValues: AnalyticsFilters = {
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-01-31'),
      userType: 'premium',
      source: 'organic',
    }

    render(<FilterPanel filters={filtersWithValues} onFilterChange={mockOnFilterChange} />)

    const startDateInput = screen.getByLabelText(/start date/i) as HTMLInputElement
    const userTypeSelect = screen.getByLabelText(/user type/i) as HTMLSelectElement
    const sourceSelect = screen.getByLabelText(/traffic source/i) as HTMLSelectElement

    expect(startDateInput.value).toBe('2024-01-01')
    expect(userTypeSelect.value).toBe('premium')
    expect(sourceSelect.value).toBe('organic')
  })

  it('includes all user type options', () => {
    render(<FilterPanel filters={defaultFilters} onFilterChange={mockOnFilterChange} />)

    const userTypeSelect = screen.getByLabelText(/user type/i) as HTMLSelectElement
    const options = Array.from(userTypeSelect.options).map((option) => option.value)

    expect(options).toContain('all')
    expect(options).toContain('new')
    expect(options).toContain('returning')
    expect(options).toContain('premium')
  })

  it('includes all traffic source options', () => {
    render(<FilterPanel filters={defaultFilters} onFilterChange={mockOnFilterChange} />)

    const sourceSelect = screen.getByLabelText(/traffic source/i) as HTMLSelectElement
    const options = Array.from(sourceSelect.options).map((option) => option.value)

    expect(options).toContain('all')
    expect(options).toContain('organic')
    expect(options).toContain('paid')
    expect(options).toContain('social')
    expect(options).toContain('direct')
    expect(options).toContain('referral')
  })
})
