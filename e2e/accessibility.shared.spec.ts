import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test('overview has no automated WCAG A/AA violations', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Performance overview' })).toBeVisible()
  await expect(page.locator('svg.recharts-surface')).toBeVisible()
  const results = await new AxeBuilder({ page }).withTags(tags).analyze()
  expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([])
})

test('filter controls retain keyboard focus and accessible semantics', async ({ page }, testInfo) => {
  await page.goto('/customers')
  if (testInfo.project.name === 'chromium-mobile') {
    const trigger = page.getByRole('button', { name: 'Filters', exact: true })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Global reporting filters' })
    await expect(dialog).toBeVisible()
    const results = await new AxeBuilder({ page }).include('#mobile-filter-panel').withTags(tags).analyze()
    expect(results.violations.map(({ id }) => id)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  } else {
    const trigger = page.getByRole('button', { name: '2025-01-01 – 2025-01-31' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.ui-calendar .rdp-day_button:focus')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    expect(await trigger.evaluate(element => getComputedStyle(element).outlineStyle)).not.toBe('none')
    await expect(page.getByRole('columnheader', { name: 'Revenue', exact: true })).toHaveAttribute('aria-sort', 'none')
  }
})
