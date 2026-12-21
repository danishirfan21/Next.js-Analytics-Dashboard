import { test, expect } from '@playwright/test'
import { kpi, chooseOption } from './helpers'

test('customer, channel and date filters change actual totals and reset', async ({ page }) => {
  await page.goto('/')
  await kpi(page, 'Page views', '108,086')
  await chooseOption(page, 'Customer type', 'New')
  await kpi(page, 'Page views', '52,347')
  await chooseOption(page, 'Acquisition channel', 'Paid search')
  await kpi(page, 'Page views', '9,322')
  await kpi(page, 'Visitors', '168')
  await kpi(page, 'Revenue', '$3,844')
  await page.getByRole('button', { name: 'Reset filters' }).click()
  await kpi(page, 'Revenue', '$82,296')
  await page.getByRole('button', { name: '2025-01-01 – 2025-01-31' }).click()
  await page.getByLabel('Start date').fill('2025-01-01')
  await page.getByLabel('End date').fill('2025-01-07')
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  await kpi(page, 'Page views', '24,527')
  await kpi(page, 'Revenue', '$18,238')
})

test('date picker supports keyboard dismissal and restores focus', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: '2025-01-01 – 2025-01-31' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Start date')).toBeFocused()
  await page.getByLabel('Start date').fill('2025-02-01')
  await expect(page.getByRole('button', { name: 'Apply', exact: true })).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

for (const query of ['?start=bad', '?start=2025-02-30', '?start=2025-01-20&end=2025-01-01']) {
  test(`invalid range ${query} recovers through reset`, async ({ page }) => {
    await page.goto('/' + query)
    const alert = page.getByRole('alert').filter({ hasText: 'Invalid date range' })
    await expect(alert).toBeVisible()
    await alert.getByRole('button', { name: 'Reset filters' }).click()
    await kpi(page, 'Revenue', '$82,296')
  })
}

test('empty range recovers through date selection', async ({ page }) => {
  await page.goto('/?start=2030-01-01&end=2030-01-31')
  await expect(page.getByRole('status')).toContainText('No data in date range')
  await page.getByRole('button', { name: 'Change date range' }).click()
  await page.getByRole('button', { name: 'Full month' }).click()
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  await kpi(page, 'Visitors', '1,858')
})
