'use client'

import { DayPicker, DateRange } from 'react-day-picker'
import { format } from 'date-fns'
import { useEffect, useState } from 'react'

function localDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : undefined
}

export default function DateRangeCalendar({ start, end, onChange }: {
  start: string
  end: string
  onChange: (start: string, end: string) => void
}) {
  const from = localDate(start)
  const to = localDate(end)
  const [month, setMonth] = useState(() => localDate(start) ?? new Date())
  useEffect(() => {
    const next = localDate(start)
    if (next) setMonth(next)
  }, [start])
  const selected: DateRange | undefined = from ? { from, to } : undefined
  return <DayPicker
    className="ui-calendar"
    mode="range"
    month={month}
    onMonthChange={setMonth}
    selected={selected}
    onSelect={range => onChange(range?.from ? format(range.from, 'yyyy-MM-dd') : '', range?.to ? format(range.to, 'yyyy-MM-dd') : '')}
    showOutsideDays
    fixedWeeks
  />
}
