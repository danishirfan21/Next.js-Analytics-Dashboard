export const DEFAULT_REPORT_START = '2025-01-01'
export const DEFAULT_REPORT_END = '2025-01-31'

/** Parse a calendar date in UTC, rejecting rollover dates such as February 30. */
export function parseReportDate(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null
}

export function dateOnly(date: Date): string | null {
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : null
}

export function invalidDateParameters(params: URLSearchParams) {
  return ['start', 'end'].some(key => params.has(key) && !parseReportDate(params.get(key)))
}
