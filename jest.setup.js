import '@testing-library/jest-dom'

// JSDOM does not implement the layout observer used by Radix and the calendar.
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
