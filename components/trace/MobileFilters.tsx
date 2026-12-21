'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import * as Dialog from '@radix-ui/react-dialog'
import { AnalyticsFilters } from '@/types/analytics'
import { dateOnly, parseReportDate, DEFAULT_REPORT_START, DEFAULT_REPORT_END } from '@/lib/reportDates'
import Select, { channelOptions, customerOptions } from '@/components/ui/Select'
import DateRangeCalendar from '@/components/ui/DateRangeCalendar'

function dateValue(date: Date | null) { return date ? dateOnly(date) ?? '' : '' }

export default function MobileFilters({ filters }: { filters: AnalyticsFilters }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [open, setOpen] = useState(false)
  const returnFocus = useRef<HTMLElement | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [draft, setDraft] = useState({
    start: dateValue(filters.startDate), end: dateValue(filters.endDate),
    customer: filters.userType, channel: filters.source,
  })
  useEffect(() => {
    const show = () => {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setOpen(true)
    }
    document.addEventListener('trace:open-filters', show)
    return () => document.removeEventListener('trace:open-filters', show)
  }, [])
  useEffect(() => {
    if (!open) setDraft({
      start: dateValue(filters.startDate), end: dateValue(filters.endDate),
      customer: filters.userType, channel: filters.source,
    })
  }, [filters, open])
  const invalid = !parseReportDate(draft.start) || !parseReportDate(draft.end) || draft.start > draft.end
  const apply = () => {
    if (invalid) return
    const next = new URLSearchParams(params.toString())
    next.set('start', draft.start); next.set('end', draft.end)
    if (draft.customer === 'all') next.delete('customer'); else next.set('customer', draft.customer)
    if (draft.channel === 'all') next.delete('channel'); else next.set('channel', draft.channel)
    router.replace(`${pathname}?${next}`, { scroll: false })
    setOpen(false)
  }
  return <div className="mobile-filters">
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild><button ref={trigger} className="mobile-filter-toggle">Filters <i aria-hidden="true" /></button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="ui-dialog-overlay" />
        <Dialog.Content id="mobile-filter-panel" className="mobile-filter-sheet ui-filter-sheet"
          onCloseAutoFocus={event => {
            if (returnFocus.current) {
              event.preventDefault()
              returnFocus.current.focus()
              returnFocus.current = null
            }
          }}>
          <div className="mobile-filter-title"><Dialog.Title>Global reporting filters</Dialog.Title><Dialog.Close asChild><button aria-label="Close filters">×</button></Dialog.Close></div>
          <Dialog.Description className="sr-only">Adjust the reporting date range, customer and acquisition channel.</Dialog.Description>
          <div className="ui-date-fields">
            <label>Start date<input type="date" value={draft.start} onChange={event => setDraft({ ...draft, start: event.target.value })} /></label>
            <label>End date<input type="date" value={draft.end} onChange={event => setDraft({ ...draft, end: event.target.value })} /></label>
          </div>
          <details className="ui-calendar-details"><summary>Choose dates on calendar</summary>
            <DateRangeCalendar start={draft.start} end={draft.end} onChange={(start, end) => setDraft({ ...draft, start, end })} />
          </details>
          <div className="ui-field"><span>Customer type</span><Select label="Customer type" value={draft.customer} options={customerOptions} onChange={customer => setDraft({ ...draft, customer: customer as typeof draft.customer })} /></div>
          <div className="ui-field"><span>Acquisition channel</span><Select label="Acquisition channel" value={draft.channel} options={channelOptions} onChange={channel => setDraft({ ...draft, channel: channel as typeof draft.channel })} /></div>
          {invalid && <p role="alert" className="filter-error">Enter valid dates with the end date on or after the start date.</p>}
          <div className="ui-actions">
            <button className="ui-button" onClick={() => setDraft({ start: DEFAULT_REPORT_START, end: DEFAULT_REPORT_END, customer: 'all', channel: 'all' })}>Reset</button>
            <Dialog.Close asChild><button className="ui-button">Cancel</button></Dialog.Close>
            <button className="ui-button ui-button-primary" disabled={invalid} onClick={apply}>Apply filters</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  </div>
}
