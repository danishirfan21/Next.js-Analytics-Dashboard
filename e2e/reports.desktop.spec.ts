import { test, expect } from '@playwright/test'
import { chart, kpi, chooseOption } from './helpers'

test('overview summaries and chart respond to combined filters', async ({ page }) => {
  await page.goto('/?customer=new&channel=paid')
  await kpi(page, 'Page views', '9,322')
  await kpi(page, 'Visitors', '168')
  await kpi(page, 'Revenue', '$3,844')
  await expect(chart(page, 'Acquisition channels').getByText('Paid search', { exact: true })).toBeVisible()
  await expect(chart(page, 'Customer segments').getByRole('group', { name: /New 100.0%/ })).toBeVisible()
  const trends = chart(page, 'Traffic trends')
  await expect(trends.locator('svg.recharts-surface')).toBeVisible()
  await trends.getByRole('button', { name: 'Visitors' }).click()
  await expect(trends.getByRole('button', { name: 'Visitors' })).toHaveAttribute('aria-pressed', 'false')
  await trends.getByRole('button', { name: 'Visitors' }).click()
  await expect(trends.getByRole('button', { name: 'Visitors' })).toHaveAttribute('aria-pressed', 'true')
})

test('acquisition metrics, numeric sorting and decimal precision', async ({ page }) => {
  await page.goto('/acquisition')
  await kpi(page, 'Organic search revenue', '$26,268')
  await kpi(page, 'Revenue per visitor', '$44.29')
  const revenue = chart(page, 'Revenue by channel')
  await expect(revenue.getByText('$26,268', { exact: true })).toBeVisible()
  await page.getByRole('tab', { name: 'Visitors' }).click()
  await expect(chart(page, 'Visitors by channel').getByText('591', { exact: true })).toBeVisible()
  await page.getByRole('tab', { name: 'Events per visitor' }).click()
  await expect(chart(page, 'Events per visitor by channel').getByText('0.46', { exact: true })).toBeVisible()
  const table = page.getByRole('table')
  const sort = table.getByRole('button', { name: 'Revenue', exact: true })
  await sort.click()
  await expect(table.getByRole('columnheader', { name: 'Revenue', exact: true })).toHaveAttribute('aria-sort', 'ascending')
  await expect(table.getByRole('row').nth(1).getByRole('cell').first()).toHaveText('Referral')
  await sort.click()
  await expect(table.getByRole('columnheader', { name: 'Revenue', exact: true })).toHaveAttribute('aria-sort', 'descending')
  await expect(table.getByRole('row').nth(1).getByRole('cell').first()).toHaveText('Organic search')
  await expect(table.getByRole('row').filter({ hasText: 'Organic search' })).toContainText('$44.45')
})

test('filtered acquisition shows zero channels and unavailable ratios', async ({ page }) => {
  await page.goto('/acquisition?channel=paid')
  const table = page.getByRole('table')
  const organic = table.getByRole('row').filter({ hasText: 'Organic search' })
  await expect(organic).toContainText('$0')
  await expect(organic).toContainText('—')
  await expect(table.getByRole('row').filter({ hasText: 'Paid search' })).toContainText('$14,406')
})

test('customer shares and table reflect the selected segment', async ({ page }) => {
  await page.goto('/customers')
  await kpi(page, 'Conversions', '837')
  const shares = chart(page, 'Revenue and visitor share')
  for (const value of ['49.4%', '35.0%', '15.6%', '23.6%', '37.4%', '39.0%']) {
    await expect(shares.getByText(value, { exact: true })).toBeVisible()
  }
  await page.getByRole('table').getByRole('button', { name: 'Revenue', exact: true }).click()
  await expect(page.getByRole('columnheader', { name: 'Revenue', exact: true })).toHaveAttribute('aria-sort', 'ascending')
  await page.getByRole('columnheader', { name: 'Revenue', exact: true }).getByRole('button').click()
  await expect(page.getByRole('table').getByRole('row').nth(1)).toContainText('Premium')
  await chooseOption(page, 'Customer type', 'New')
  await kpi(page, 'Revenue', '$19,406')
  const row = page.getByRole('table').getByRole('row').filter({ hasText: 'New' })
  await expect(row).toContainText('918')
  await expect(row).toContainText('313')
  await expect(row).toContainText('$21.14')
})

test('engagement metrics and granularity expose correctly formatted values', async ({ page }) => {
  await page.goto('/engagement')
  await kpi(page, 'Page views', '108,086')
  await kpi(page, 'Bounce rate', '33.4%')
  const trend = chart(page, 'Engagement over time')
  await expect(trend.locator('svg.recharts-surface')).toBeVisible()
  await trend.getByRole('button', { name: 'Inspect first point' }).click()
  await expect(trend.getByRole('status')).toContainText('Page views: 3,936')
  await expect(trend.getByRole('status')).toContainText('Visitors: 832')
  await trend.getByRole('button', { name: 'Unpin' }).click()
  for (const [tab, value] of [
    ['Bounce rate', 'Bounce rate: 33.5%'],
    ['Session duration', 'Avg. session duration: 3m 32s'],
    ['Conversions', 'Conversions: 28'],
  ]) {
    await trend.getByRole('tab', { name: tab }).click()
    await trend.getByRole('button', { name: 'Inspect first point' }).click()
    await expect(trend.getByRole('status')).toContainText(value)
  }
  await trend.getByRole('tab', { name: 'Weekly' }).click()
  await expect(trend.getByRole('tab', { name: 'Weekly' })).toHaveAttribute('aria-selected', 'true')
  await trend.getByRole('button', { name: 'Inspect first point' }).click()
  await expect(trend.getByRole('status')).toContainText('Week of Dec 30')
  await trend.getByRole('tab', { name: 'Daily' }).click()
  await expect(trend.getByRole('tab', { name: 'Daily' })).toHaveAttribute('aria-selected', 'true')
})

test('hover tooltip displays the plotted values', async ({ page }) => {
  await page.goto('/')
  const trend = chart(page, 'Traffic trends')
  const plot = trend.locator('svg.recharts-surface')
  await expect(plot).toBeVisible()
  await plot.hover({ position: { x: 420, y: 100 } })
  await expect(trend.getByText(/Page views · [\d,]+/)).toBeVisible()
  await expect(trend.getByText(/Visitors · [\d,]+/)).toBeVisible()
})

test('engagement tooltips format each metric in its own units', async ({ page }) => {
  await page.goto('/engagement?start=2025-01-01&end=2025-01-01')
  const trend = chart(page, 'Engagement over time')
  const plot = trend.locator('svg.recharts-surface')
  for (const [tab, value] of [
    ['Traffic', 'Page views · 3,936'],
    ['Bounce rate', 'Bounce rate · 33.5%'],
    ['Session duration', 'Avg. session duration · 3m 32s'],
    ['Conversions', 'Conversions · 28'],
  ]) {
    await trend.getByRole('tab', { name: tab }).click()
    const box = await plot.boundingBox()
    expect(box).not.toBeNull()
    await plot.hover({ position: { x: Math.round(box!.width / 2), y: Math.round(box!.height / 2) } })
    await expect(trend.getByText(value, { exact: true })).toBeVisible()
  }
})

test('engagement summary charts show formatted hover readings', async ({ page }) => {
  await page.goto('/engagement?start=2025-01-01&end=2025-01-01')
  for (const [title, reading] of [
    ['Bounce rate', 'Bounce rate · 33.5%'],
    ['Average session duration', 'Average session duration · 3m 32s'],
  ]) {
    const region = page.getByRole('region', { name: title, exact: true })
    const plot = region.locator('svg.recharts-surface')
    await expect(plot).toBeVisible()
    const box = await plot.boundingBox()
    await plot.hover({ position: { x: Math.round(box!.width / 2), y: Math.round(box!.height / 2) } })
    await expect(region.getByText(reading, { exact: true })).toBeVisible()
  }
})

test('bar and share charts expose value tooltips to keyboard users', async ({ page }) => {
  for (const [route, target, reading] of [
    ['/', /Organic search · 591 visitors/, '591 visitors'],
    ['/', /New · 918 visitors/, '918 visitors'],
    ['/acquisition', /Organic search · Revenue/, '$26,268'],
    ['/customers?customer=premium', /Premium · Revenue/, '100.0% share'],
  ] as const) {
    await page.goto(route)
    const mark = page.getByRole('img', { name: target }).first()
    await mark.focus()
    await expect(page.getByRole('tooltip')).toContainText(reading)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  }
})
