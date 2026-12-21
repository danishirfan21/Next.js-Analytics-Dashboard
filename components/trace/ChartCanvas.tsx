'use client'

import { useEffect, useRef, useState } from 'react'

export default function ChartCanvas({ height, children }: { height: number; children: React.ReactNode }) {
  const canvas = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const check = () => {
      const svg = element.querySelector('svg.recharts-surface')
      if (svg && svg.getBoundingClientRect().width > 0 && svg.querySelector('.recharts-cartesian-grid, .recharts-line-curve')) {
        setReady(true)
        observer.disconnect()
      }
    }
    const observer = new MutationObserver(check)
    observer.observe(element, { childList: true, subtree: true, attributes: true })
    check()
    return () => observer.disconnect()
  }, [])

  return <div className="chart-canvas min-w-0" style={{ height }} aria-busy={!ready}>
    <div ref={canvas} className={`chart-canvas-content ${ready ? 'is-ready' : ''}`} aria-hidden={!ready || undefined}>{children}</div>
    {!ready && <div className="chart-placeholder" role="status" aria-label="Loading chart">
      <span className="sr-only">Loading chart</span>
      <div className="chart-placeholder-plot" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <i key={index} />)}</div>
      <div className="chart-placeholder-axis" aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <i key={index} />)}</div>
    </div>}
  </div>
}
