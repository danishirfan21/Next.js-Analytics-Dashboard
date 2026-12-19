import { test, expect } from '@playwright/test'
import { baseline, kpi, routes } from './helpers'

for (const route of routes) {
  test(`${route.title} renders and marks its navigation link`, async ({ page }) => {
    const response = await page.goto(route.path)
    expect(response?.ok()).toBeTruthy()
    await expect(page.getByRole('heading', { level: 1, name: route.title })).toBeVisible()
    const nav = page.getByRole('navigation', { name: 'Primary navigation' })
    await expect(nav.getByRole('link', { name: route.link, exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1)
    if (route.path === '/acquisition') await kpi(page, 'Organic search revenue', '$26,268')
    else await kpi(page, 'Visitors', baseline.visitors)
  })
}

test('navigation preserves URL filters across reloads', async ({ page }) => {
  await page.goto('/?customer=new&channel=paid&start=2025-01-01&end=2025-01-31')
  await kpi(page, 'Visitors', '168')
  const nav = page.getByRole('navigation', { name: 'Primary navigation' })
  await nav.getByRole('link', { name: 'Customers' }).click()
  await expect(page).toHaveURL(/\/customers\?.*customer=new.*channel=paid/, { timeout: 15000 })
  await kpi(page, 'Revenue', '$3,844')
  await page.reload()
  await kpi(page, 'Conversions', '62')
  await expect(nav.getByRole('link', { name: 'Customers' })).toHaveAttribute('aria-current', 'page')
})

test('theme persists across reload and navigation', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Dark mode' }).click()
  await expect(page.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Engagement' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Traffic & engagement')
  await expect(page.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Light mode' }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
})
