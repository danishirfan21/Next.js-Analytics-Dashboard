'use client'

import * as SelectPrimitive from '@radix-ui/react-select'

export type SelectOption = { value: string; label: string }

export default function Select({ label, value, options, onChange }: {
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}) {
  return <SelectPrimitive.Root value={value} onValueChange={onChange}>
    <SelectPrimitive.Trigger className="ui-select-trigger" aria-label={label}>
      <SelectPrimitive.Value />
      <SelectPrimitive.Icon asChild><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content className="ui-select-content" position="popper" sideOffset={5} collisionPadding={12}>
        <SelectPrimitive.ScrollUpButton className="ui-select-scroll">⌃</SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport>
          {options.map(option => <SelectPrimitive.Item className="ui-select-item" key={option.value} value={option.value}>
            <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
            <SelectPrimitive.ItemIndicator className="ui-select-check" aria-hidden="true">✓</SelectPrimitive.ItemIndicator>
          </SelectPrimitive.Item>)}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="ui-select-scroll">⌄</SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>
}

export const customerOptions: SelectOption[] = [
  { value: 'all', label: 'All customers' }, { value: 'new', label: 'New' },
  { value: 'returning', label: 'Returning' }, { value: 'premium', label: 'Premium' },
]
export const channelOptions: SelectOption[] = [
  { value: 'all', label: 'All channels' }, { value: 'organic', label: 'Organic search' },
  { value: 'paid', label: 'Paid search' }, { value: 'social', label: 'Social' },
  { value: 'direct', label: 'Direct' }, { value: 'referral', label: 'Referral' },
]
