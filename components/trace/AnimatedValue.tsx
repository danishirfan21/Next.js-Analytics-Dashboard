'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const preference = '(prefers-reduced-motion: reduce)'
const subscribe = (notify: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => {}
  const media = window.matchMedia(preference)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}
const getPreference = () => typeof window.matchMedia !== 'function' || window.matchMedia(preference).matches

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getPreference, () => true)
}

const numberPattern = /[\d,]+(?:\.\d+)?/g

// Keep the final formatted value available to assistive technology throughout.
export default function AnimatedValue({ value }: { value: string }) {
  const reduced = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const previous = useRef<string | null>(null)

  useEffect(() => {
    const from = previous.current?.match(numberPattern) ?? []
    const parts = value.match(numberPattern) ?? []
    if (reduced || !parts.length || typeof requestAnimationFrame !== 'function') {
      setDisplay(value)
      if (previous.current !== null) previous.current = value
      return
    }
    const startValues = parts.map((_, index) => from.length === parts.length ? Number(from[index].replace(/,/g, '')) : 0)
    const formatters = parts.map(token => {
      const decimals = token.includes('.') ? token.split('.')[1].length : 0
      return new Intl.NumberFormat('en-US', {
        useGrouping: token.includes(','), minimumFractionDigits: decimals, maximumFractionDigits: decimals,
      })
    })
    let frame = 0
    let start: number | undefined
    const render = (time: number) => {
      if (start === undefined) start = time
      const progress = Math.min(1, (time - start) / 650)
      const eased = 1 - Math.pow(1 - progress, 3)
      let index = 0
      const next = progress === 1 ? value : value.replace(numberPattern, token => {
        const i = index++
        const end = Number(token.replace(/,/g, ''))
        return formatters[i].format(startValues[i] + (end - startValues[i]) * eased)
      })
      previous.current = next
      setDisplay(next)
      if (progress < 1) frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)
    return () => cancelAnimationFrame(frame)
  }, [value, reduced])

  return <span className="animated-value" role="img" aria-label={value}><span aria-hidden="true">{reduced ? value : display}</span></span>
}
