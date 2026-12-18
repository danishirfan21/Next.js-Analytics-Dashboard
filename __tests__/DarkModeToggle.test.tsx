import { render, screen, fireEvent } from '@testing-library/react'
import DarkModeToggle from '@/components/DarkModeToggle'

beforeEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
  window.matchMedia = jest.fn().mockReturnValue({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() })
})

it('switches and persists appearance without navigating', () => {
  render(<DarkModeToggle />)
  fireEvent.click(screen.getByRole('button', { name: 'Dark mode' }))
  expect(document.documentElement).toHaveClass('dark')
  expect(localStorage.getItem('theme')).toBe('dark')
  fireEvent.click(screen.getByRole('button', { name: 'Light mode' }))
  expect(document.documentElement).not.toHaveClass('dark')
  expect(localStorage.getItem('theme')).toBe('light')
})

it('respects system preference until explicitly overridden', () => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true, addEventListener: jest.fn(), removeEventListener: jest.fn() })
  render(<DarkModeToggle />)
  expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true')
  expect(localStorage.getItem('theme')).toBeNull()
})

it('restores the saved preference', () => {
  localStorage.setItem('theme', 'dark')
  render(<DarkModeToggle />)
  expect(document.documentElement).toHaveClass('dark')
  expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true')
})
