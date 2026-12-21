'use client'

import * as Tooltip from '@radix-ui/react-tooltip'
import type { CSSProperties, ReactNode } from 'react'

export default function ChartValueHint({ title, detail, children, className, style }: {
  title: string
  detail: string
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return <Tooltip.Provider delayDuration={200}>
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <div role="img" tabIndex={0} className={className} style={style} aria-label={title + ' · ' + detail}>
          {children}
        </div>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="chart-value-tooltip" sideOffset={8} collisionPadding={12}>
          <strong>{title}</strong><span>{detail}</span><Tooltip.Arrow className="chart-value-tooltip-arrow" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  </Tooltip.Provider>
}
