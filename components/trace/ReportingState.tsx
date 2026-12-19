'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export function ReportingState({ kind = 'empty', dateOnly = false, title }: {
  kind?: 'empty' | 'invalid'
  dateOnly?: boolean
  title: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const reset = () => {
    const next = new URLSearchParams(params.toString())
    for (const key of ['start', 'end', 'customer', 'channel']) next.delete(key)
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false })
  }
  const changeDate = () => {
    if (window.matchMedia('(max-width: 767px)').matches) {
      document.dispatchEvent(new Event('trace:open-filters'))
    } else {
      document.querySelector<HTMLInputElement>('[aria-label="Start date"]')?.focus()
    }
  }
  return <section className="reporting-state" role={kind === 'invalid' ? 'alert' : 'status'}>
    <span className="state-icon" aria-hidden="true">{kind === 'invalid' ? '!' : '⌕'}</span>
    <h2>{kind === 'invalid' ? 'Invalid date range' : dateOnly ? 'No data in date range' : title}</h2>
    <p>{kind === 'invalid' ? 'Enter valid dates with the end date on or after the start date.' : dateOnly ? 'Reporting data is available from Jan 1 to Jan 31, 2025.' : 'No recorded activity matches the selected reporting filters.'}</p>
    <div className="state-actions">
      <button onClick={reset}>Reset filters</button>
      {kind === 'empty' && <button onClick={changeDate}>Change date range</button>}
    </div>
  </section>
}

export function ReportingSkeleton() {
  return <section className="report-skeleton" role="status" aria-busy="true" aria-label="Loading report">
    <span className="sr-only">Loading report</span>
    <div className="skeleton-kpis" aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <div key={i}><i /><i /></div>)}</div>
    <div className="skeleton-chart" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="skeleton-rows" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <div key={i}><i /><i /></div>)}</div>
  </section>
}
