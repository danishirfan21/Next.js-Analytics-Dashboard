'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import * as Popover from '@radix-ui/react-popover'
import { endOfMonth, format, startOfMonth, subDays } from 'date-fns'
import { AnalyticsFilters } from '@/types/analytics'
import { dateOnly, parseReportDate, DEFAULT_REPORT_END } from '@/lib/reportDates'
import DateRangeCalendar from '@/components/ui/DateRangeCalendar'

export default function DateRangePicker({ filters }: { filters: AnalyticsFilters }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const start = filters.startDate ? dateOnly(filters.startDate) ?? '' : ''
  const end = filters.endDate ? dateOnly(filters.endDate) ?? '' : ''
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({ start, end })
  const popover = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const show = () => { setDraft({ start, end }); setOpen(true) }
    document.addEventListener('trace:desktop-dates', show)
    return () => document.removeEventListener('trace:desktop-dates', show)
  }, [start, end])
  const changeOpen = (next: boolean) => {
    if (next) setDraft({ start, end })
    setOpen(next)
  }
  const invalid = !parseReportDate(draft.start) || !parseReportDate(draft.end) || draft.start > draft.end
  const apply = () => {
    if (invalid) return
    const next = new URLSearchParams(params.toString())
    next.set('start', draft.start)
    next.set('end', draft.end)
    router.replace(`${pathname}?${next}`, { scroll: false })
    setOpen(false)
  }
  // Presets use the reporting period's latest available date.
  const anchor = new Date(`${DEFAULT_REPORT_END}T12:00:00`)
  const date = (value: Date) => format(value, 'yyyy-MM-dd')
  const presets = [
    ['Full month', date(startOfMonth(anchor)), date(endOfMonth(anchor))],
    ['First 7 days', date(startOfMonth(anchor)), date(subDays(startOfMonth(anchor), -6))],
    ['Last 7 days', date(subDays(anchor, 6)), date(anchor)],
    ['Last 14 days', date(subDays(anchor, 13)), date(anchor)],
  ]
  return <Popover.Root open={open} onOpenChange={changeOpen}>
    <Popover.Trigger className="ui-button ui-date-trigger">
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3" y="5" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M6 3v4m8-4v4M3 9h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
      {start} – {end}
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content ref={popover} className="ui-date-popover" sideOffset={8} align="start" collisionPadding={12}
        onOpenAutoFocus={event => {
          const day = popover.current?.querySelector<HTMLButtonElement>('.rdp-selected .rdp-day_button')
          if (day) { event.preventDefault(); day.focus() }
        }}>
        <h2>Date range</h2>
        <div className="date-presets">{presets.map(([label, from, to]) => <button type="button" key={label} aria-pressed={draft.start === from && draft.end === to} onClick={() => setDraft({ start: from, end: to })}>{label}</button>)}</div>
        <DateRangeCalendar start={draft.start} end={draft.end} onChange={(from, to) => setDraft({ start: from, end: to })} />
        <div className="ui-date-fields">
          <label>Start date<input type="date" value={draft.start} onChange={e => setDraft({ ...draft, start: e.target.value })} /></label>
          <label>End date<input type="date" value={draft.end} onChange={e => setDraft({ ...draft, end: e.target.value })} /></label>
        </div>
        {invalid && <p role="alert" className="filter-error">Enter valid dates with the end date on or after the start date.</p>}
        <div className="ui-actions"><button type="button" className="ui-button" onClick={() => setOpen(false)}>Cancel</button><button type="button" className="ui-button ui-button-primary" disabled={invalid} onClick={apply}>Apply</button></div>
        <Popover.Arrow className="ui-popover-arrow" />
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}
