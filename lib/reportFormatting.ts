export function formatReportMetric(value: number | null | undefined, format: (value: number) => string, denominator?: number) {
  if (value == null || !Number.isFinite(value) || denominator === 0) return '—'
  return format(value)
}
