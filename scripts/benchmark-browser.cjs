const fs = require('node:fs')
const { performance } = require('node:perf_hooks')
const { chromium } = require('@playwright/test')

const label = process.argv[2] || 'current'
if (!/^[a-z0-9-]+$/.test(label)) throw new Error('Use a lowercase alphanumeric label')
const base = process.env.BENCHMARK_URL || 'http://127.0.0.1:3102'
const chromePath = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || chromium.executablePath()
const routes = ['/', '/acquisition', '/customers', '/engagement']
const headings = ['Performance overview', 'Acquisition', 'Customer segments', 'Traffic & engagement']
const warmups = 2, iterations = 5
const interactionsOnly = process.argv.includes('--interactions-only')
function summary(samples) {
  const sorted = [...samples].sort((a, b) => a - b)
  return { median: sorted[Math.floor(sorted.length / 2)], p95: sorted[Math.ceil(sorted.length * .95) - 1], samples }
}
async function main() {
  const { default: lighthouse } = await import('lighthouse')
  const { default: desktop } = await import('lighthouse/core/config/desktop-config.js')
  const { launch } = await import('chrome-launcher')
  const previousPath = 'artifacts/performance/browser-' + label + '.json'
  const loads = interactionsOnly && fs.existsSync(previousPath) ? JSON.parse(fs.readFileSync(previousPath, 'utf8')).loads : []
  for (const route of interactionsOnly ? [] : routes) {
    const samples = []
    for (let i = 0; i < 3; i++) {
      const chrome = await launch({ chromePath, chromeFlags: ['--headless', '--no-sandbox', '--disable-dev-shm-usage'] })
      try {
        const result = await lighthouse(base + route, {
          port: chrome.port, logLevel: 'error', output: 'json', onlyCategories: ['performance'],
        }, desktop)
        if (!result || result.lhr.runtimeError) throw new Error(result?.lhr.runtimeError?.message || 'Lighthouse failed')
        const { audits, configSettings, environment } = result.lhr
        const js = audits['resource-summary'].details.items.find(item => item.resourceType === 'script')
        samples.push({
          lcpMs: audits['largest-contentful-paint'].numericValue,
          cls: audits['cumulative-layout-shift'].numericValue,
          tbtMs: audits['total-blocking-time'].numericValue,
          fcpMs: audits['first-contentful-paint'].numericValue,
          speedIndexMs: audits['speed-index'].numericValue,
          jsTransferBytes: js?.transferSize ?? null,
          jsResourceBytes: js?.resourceSize ?? null,
          settings: { formFactor: configSettings.formFactor, screenEmulation: configSettings.screenEmulation, throttlingMethod: configSettings.throttlingMethod, throttling: configSettings.throttling },
          userAgent: environment.hostUserAgent,
        })
      } finally { await chrome.kill() }
    }
    loads.push({ route, samples })
    console.log('Lighthouse', route, samples.map(s => Math.round(s.lcpMs)))
  }
  const browser = await chromium.launch({ executablePath: chromePath, headless: true })
  const bundles = []
  for (const route of routes) {
    const coldPage = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' })
    await coldPage.goto(base + route, { waitUntil: 'load' })
    bundles.push({ route, ...await coldPage.evaluate(() => {
      const resources = performance.getEntriesByType('resource').filter(entry => entry.name.split('?')[0].endsWith('.js'))
      return { requests: resources.length, transferBytes: resources.reduce((n, entry) => n + entry.transferSize, 0), decodedBytes: resources.reduce((n, entry) => n + entry.decodedBodySize, 0) }
    }) })
    await coldPage.close()
  }
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' })
  const page = await context.newPage()
  const timings = {}
  async function measure(name, action, reset = async () => {}) {
    const samples = []
    for (let i = 0; i < warmups + iterations; i++) {
      const start = performance.now()
      await action()
      if (i >= warmups) samples.push(performance.now() - start)
      await reset()
    }
    timings[name] = summary(samples)
  }
  try {
    await page.goto(base + '/')
    const nav = page.getByRole('navigation', { name: 'Primary navigation' })
    await measure('clientNavigation', async () => {
      await nav.getByRole('link', { name: 'Engagement' }).click()
      await page.getByRole('heading', { name: 'Traffic & engagement', level: 1 }).waitFor()
    }, async () => {
      await nav.getByRole('link', { name: 'Overview' }).click()
      await page.getByRole('heading', { name: 'Performance overview', level: 1 }).waitFor()
    })
    await measure('filterToRender', async () => {
      await page.getByRole('combobox', { name: 'Customer type' }).click()
      await page.getByRole('option', { name: 'New', exact: true }).click()
      await page.getByRole('region', { name: 'Key performance indicators' }).getByText('52,347', { exact: true }).waitFor()
    }, async () => {
      await page.getByRole('button', { name: 'Reset filters' }).click()
      await page.getByRole('region', { name: 'Key performance indicators' }).getByText('108,086', { exact: true }).waitFor()
    })
    await nav.getByRole('link', { name: 'Engagement' }).click()
    await page.getByRole('heading', { name: 'Traffic & engagement', level: 1 }).waitFor()
    await measure('metricSwitch', async () => {
      await page.getByRole('tab', { name: 'Bounce rate' }).click()
      await page.getByRole('tab', { name: 'Bounce rate', selected: true }).waitFor()
    }, async () => {
      await page.getByRole('tab', { name: 'Traffic' }).click()
      await page.getByRole('tab', { name: 'Traffic', selected: true }).waitFor()
    })
    await measure('granularitySwitch', async () => {
      await page.getByRole('tab', { name: 'Weekly' }).click()
      await page.getByRole('tab', { name: 'Weekly', selected: true }).waitFor()
    }, async () => {
      await page.getByRole('tab', { name: 'Daily' }).click()
      await page.getByRole('tab', { name: 'Daily', selected: true }).waitFor()
    })
    await measure('chartPin', async () => {
      await page.getByRole('button', { name: 'Inspect first point' }).click()
      await page.getByRole('status').waitFor()
    }, async () => {
      await page.getByRole('button', { name: 'Unpin' }).click()
    })
    await nav.getByRole('link', { name: 'Acquisition' }).click()
    await page.getByRole('heading', { name: 'Acquisition', level: 1 }).waitFor()
    await measure('tableSort', async () => {
      await page.getByRole('columnheader', { name: 'Revenue', exact: true }).getByRole('button').click()
      await page.locator('th[aria-sort="ascending"]').filter({ hasText: 'Revenue' }).waitFor()
    }, async () => {
      await page.getByRole('columnheader', { name: 'Revenue', exact: true }).getByRole('button').click()
      await page.locator('th[aria-sort="descending"]').filter({ hasText: 'Revenue' }).waitFor()
    })
    console.log(timings)
    fs.mkdirSync('artifacts/performance', { recursive: true })
    fs.writeFileSync('artifacts/performance/browser-' + label + '.json', JSON.stringify({
      environment: { node: process.version, platform: process.platform, browser: browser.version(), viewport: '1440x1000', colorScheme: 'light', interactionThrottling: 'none' },
      methodology: { lighthouseRuns: 3, lighthousePreset: 'desktop', warmups, iterations, interactionTiming: 'Wall clock including Playwright actions and visible state waits; resets excluded' },
      loads, bundles, timings,
    }, null, 2))
  } finally { await browser.close() }
}
// Lighthouse can retain Windows process handles after Chrome has been closed.
main().then(() => process.exit(0), error => { console.error(error); process.exit(1) })
