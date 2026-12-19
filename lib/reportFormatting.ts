export function formatReportMetric(value: number | null | undefined, format: (value: number) => string, denominator?: number) {
  if (value == null || !Number.isFinite(value) || denominator === 0) return '—'
  return format(value)
}

export const formatCount = (value: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)
export const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value)
export const formatRevenuePerVisitor = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
export const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`
export const formatEventsPerVisitor = (value: number) => value.toFixed(2)
export function formatDuration(seconds: number) {
  const rounded = Math.max(0, Math.round(seconds))
  return `${Math.floor(rounded / 60)}m ${rounded % 60}s`
}

export function barPercent(value: number, maximum: number) {
  return Number.isFinite(value) && Number.isFinite(maximum) && maximum > 0
    ? Math.max(0, Math.min(100, value / maximum * 100))
    : 0
}
