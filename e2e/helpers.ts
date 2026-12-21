import { expect, type Page } from '@playwright/test'

export const routes = [
  { path: '/', title: 'Performance overview', link: 'Overview' },
  { path: '/acquisition', title: 'Acquisition', link: 'Acquisition' },
  { path: '/customers', title: 'Customer segments', link: 'Customers' },
  { path: '/engagement', title: 'Traffic & engagement', link: 'Engagement' },
]

// Fixed expectations independently summed from January demo records.
export const baseline = { views: '108,086', visitors: '1,858', revenue: '$82,296', conversions: '837' }
export const newPaid = { views: '9,322', visitors: '168', revenue: '$3,844', conversions: '62' }

export async function kpi(page: Page, label: string, value: string) {
  const strip = page.getByRole('region', { name: 'Key performance indicators' })
  await expect(strip.getByText(label, { exact: true }).locator('..').getByText(value, { exact: true })).toBeVisible()
}

export function chart(page: Page, title: string) {
  return page.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) })
}

export async function chooseOption(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}
