'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { AnalyticsFilters } from '@/types/analytics'
import { dateOnly, parseReportDate } from '@/lib/reportDates'

const presets = [
  ['Full month', '2025-01-01', '2025-01-31'],
  ['First 7 days', '2025-01-01', '2025-01-07'],
  ['Last 7 days', '2025-01-25', '2025-01-31'],
  ['Last 14 days', '2025-01-18', '2025-01-31'],
]

export default function DateRangePicker({ filters }: { filters: AnalyticsFilters }) {
  const router = useRouter(); const pathname = usePathname(); const params = useSearchParams()
  const start = filters.startDate ? dateOnly(filters.startDate) ?? '' : ''
  const end = filters.endDate ? dateOnly(filters.endDate) ?? '' : ''
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({ start, end })
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = () => { setOpen(false); trigger.current?.focus() }
  useEffect(() => {
    const show = () => { setDraft({ start, end }); setOpen(true) }
    document.addEventListener('trace:desktop-dates', show)
    return () => document.removeEventListener('trace:desktop-dates', show)
  }, [start, end])
  useEffect(() => {
    if (!open) return
    root.current?.querySelector<HTMLInputElement>('input')?.focus()
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key) }
  }, [open])
  const invalid = !parseReportDate(draft.start) || !parseReportDate(draft.end) || draft.start > draft.end
  const apply = () => {
    if (invalid) return
    const next = new URLSearchParams(params.toString())
    next.set('start', draft.start); next.set('end', draft.end)
    router.replace(`${pathname}?${next}`, { scroll: false }); close()
  }
  return <div className="date-picker" ref={root}>
    <button ref={trigger} type="button" className="filter-control" aria-expanded={open} aria-controls="desktop-date-panel" onClick={() => { if (open) close(); else { setDraft({ start, end }); setOpen(true) } }}>
      {start} – {end}
    </button>
    {open && <section id="desktop-date-panel" className="date-panel" aria-label="Choose date range">
      <h2>Date range</h2>
      <div className="date-presets">{presets.map(([label, from, to]) => <button type="button" key={label} aria-pressed={draft.start === from && draft.end === to} onClick={() => setDraft({ start: from, end: to })}>{label}</button>)}</div>
      <label>Start date<input type="date" value={draft.start} onChange={e => setDraft({ ...draft, start: e.target.value })} /></label>
      <label>End date<input type="date" value={draft.end} onChange={e => setDraft({ ...draft, end: e.target.value })} /></label>
      {invalid && <p role="alert">Enter valid dates with the end date on or after the start date.</p>}
      <div className="state-actions"><button type="button" onClick={close}>Cancel</button><button type="button" disabled={invalid} onClick={apply}>Apply</button></div>
    </section>}
  </div>
}
