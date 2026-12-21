import { test, expect } from '@playwright/test'

for (const preference of ['no-preference', 'reduce'] as const) {
  test(`KPI motion respects ${preference}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: preference })
    await page.addInitScript(() => {
      const state = window as Window & { motionSamples?: string[] }
      state.motionSamples = []
      new MutationObserver(() => {
        const value = document.querySelector('.animated-value')?.textContent
        if (value && state.motionSamples?.at(-1) !== value) state.motionSamples?.push(value)
      }).observe(document, { childList: true, characterData: true, subtree: true })
    })
    await page.goto('/')
    await expect(page.locator('.animated-value').first()).toHaveText('108,086')
    if (preference === 'no-preference') {
      await expect.poll(() => page.evaluate(() => {
        const samples = (window as Window & { motionSamples?: string[] }).motionSamples ?? []
        return samples.some(value => {
          const number = Number(value.replace(/,/g, ''))
          return number > 0 && number < 108086
        })
      })).toBe(true)
    } else {
      const samples = await page.evaluate(() => (window as Window & { motionSamples?: string[] }).motionSamples ?? [])
      expect(samples.every(value => value === '108,086')).toBe(true)
    }
  })
}
