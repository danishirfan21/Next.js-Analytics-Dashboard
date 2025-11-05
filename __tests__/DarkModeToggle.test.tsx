import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DarkModeToggle from '@/components/DarkModeToggle'

describe('DarkModeToggle', () => {
  let mockMatchMedia: jest.Mock

  beforeEach(() => {
    // Mock localStorage
    Storage.prototype.getItem = jest.fn()
    Storage.prototype.setItem = jest.fn()

    // Mock matchMedia
    mockMatchMedia = jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }))
    window.matchMedia = mockMatchMedia

    // Clean up document classes
    document.documentElement.classList.remove('dark')
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('renders the dark mode toggle button', () => {
    render(<DarkModeToggle />)

    const button = screen.getByRole('button', { name: /toggle dark mode/i })
    expect(button).toBeInTheDocument()
  })

  it('toggles dark mode on click', async () => {
    render(<DarkModeToggle />)

    const button = screen.getByRole('button', { name: /toggle dark mode/i })

    // Initial state - light mode (moon icon)
    await waitFor(() => {
      expect(button).toHaveTextContent('🌙')
    })

    // Click to enable dark mode
    fireEvent.click(button)

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true)
      expect(localStorage.setItem).toHaveBeenCalledWith('theme', 'dark')
    })

    // Click again to disable dark mode
    fireEvent.click(button)

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(false)
      expect(localStorage.setItem).toHaveBeenCalledWith('theme', 'light')
    })
  })

  it('initializes with dark mode when localStorage has dark theme', async () => {
    ;(Storage.prototype.getItem as jest.Mock).mockReturnValue('dark')

    render(<DarkModeToggle />)

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true)
    })
  })

  it('initializes with dark mode when system prefers dark', async () => {
    mockMatchMedia.mockImplementation((query) => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }))

    render(<DarkModeToggle />)

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true)
    })
  })

  it('has proper accessibility attributes', () => {
    render(<DarkModeToggle />)

    const button = screen.getByRole('button', { name: /toggle dark mode/i })
    expect(button).toHaveAttribute('aria-label', 'Toggle dark mode')
  })
})
