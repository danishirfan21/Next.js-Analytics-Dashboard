'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { AnalyticsFilters } from '@/types/analytics'
import { dateOnly, parseReportDate } from '@/lib/reportDates'

function dateValue(date: Date | null) { return date ? dateOnly(date) ?? '' : '' }

export default function MobileFilters({ filters }: { filters: AnalyticsFilters }) {
  const router = useRouter(); const pathname = usePathname(); const params = useSearchParams()
  const [open, setOpen] = useState(false); const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const openFilters = () => setOpen(true)
    document.addEventListener('trace:open-filters', openFilters)
    return () => document.removeEventListener('trace:open-filters', openFilters)
  }, [])
  const [draft, setDraft] = useState({ start: dateValue(filters.startDate), end: dateValue(filters.endDate), customer: filters.userType, channel: filters.source })
  useEffect(() => { if (!open) setDraft({ start: dateValue(filters.startDate), end: dateValue(filters.endDate), customer: filters.userType, channel: filters.source }) }, [filters, open])
  useEffect(() => {
    if (!open) return
    const triggerButton = trigger.current
    const previousOverflow = document.body.style.overflow
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
      if (event.key === 'Tab') {
        const controls = Array.from(document.querySelectorAll<HTMLElement>('#mobile-filter-panel button:not(:disabled), #mobile-filter-panel input, #mobile-filter-panel select'))
        if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls[controls.length - 1]?.focus() }
        else if (!event.shiftKey && document.activeElement === controls[controls.length - 1]) { event.preventDefault(); controls[0]?.focus() }
      }
    }
    document.body.style.overflow = 'hidden'
    document.querySelector<HTMLElement>('#mobile-filter-panel button')?.focus()
    window.addEventListener('keydown', close)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', close); triggerButton?.focus() }
  }, [open])
  const invalid = !parseReportDate(draft.start) || !parseReportDate(draft.end) || draft.start > draft.end
  const apply = () => { if (invalid) return; const next = new URLSearchParams(params.toString()); next.set('start', draft.start); next.set('end', draft.end); if (draft.customer === 'all') next.delete('customer'); else next.set('customer', draft.customer); if (draft.channel === 'all') next.delete('channel'); else next.set('channel', draft.channel); router.replace(`${pathname}?${next}`, { scroll: false }); setOpen(false); trigger.current?.focus() }
  const summary = `${dateValue(filters.startDate).slice(5).replace('-', '/')} – ${dateValue(filters.endDate).slice(5).replace('-', '/')} · ${filters.userType === 'all' ? 'All customers' : filters.userType} · ${filters.source === 'all' ? 'All channels' : filters.source}`
  return <div className="mobile-filters"><button ref={trigger} className="mobile-filter-toggle" aria-expanded={open} aria-controls="mobile-filter-panel" onClick={() => setOpen(true)}>Filters{(filters.userType !== 'all' || filters.source !== 'all' || dateValue(filters.startDate) !== '2025-01-01' || dateValue(filters.endDate) !== '2025-01-31') && <i />}</button><button className="mobile-filter-summary" onClick={() => setOpen(true)}>{summary}</button>{open && <div className="mobile-filter-backdrop" role="presentation" onMouseDown={() => setOpen(false)}><section id="mobile-filter-panel" role="dialog" aria-modal="true" aria-label="Global reporting filters" className="mobile-filter-sheet" onMouseDown={(event) => event.stopPropagation()}><div className="mobile-filter-title"><h2>Filters</h2><button aria-label="Close filters" onClick={() => setOpen(false)}>×</button></div><label>Start date<input type="date" value={draft.start} onChange={(event) => setDraft({ ...draft, start: event.target.value })} /></label><label>End date<input type="date" value={draft.end} onChange={(event) => setDraft({ ...draft, end: event.target.value })} /></label><label>Customer type<select value={draft.customer} onChange={(event) => setDraft({ ...draft, customer: event.target.value as typeof draft.customer })}><option value="all">All customers</option><option value="new">New</option><option value="returning">Returning</option><option value="premium">Premium</option></select></label><label>Acquisition channel<select value={draft.channel} onChange={(event) => setDraft({ ...draft, channel: event.target.value as typeof draft.channel })}><option value="all">All channels</option><option value="organic">Organic search</option><option value="paid">Paid search</option><option value="social">Social</option><option value="direct">Direct</option><option value="referral">Referral</option></select></label>{invalid && <p role="alert" className="filter-error">Enter valid dates with the end date on or after the start date.</p>}<div className="mobile-filter-actions"><button onClick={() => setDraft({ start: '2025-01-01', end: '2025-01-31', customer: 'all', channel: 'all' })}>Reset</button><button onClick={() => setOpen(false)}>Cancel</button><button disabled={invalid} onClick={apply}>Apply filters</button></div></section></div>}</div>
}
