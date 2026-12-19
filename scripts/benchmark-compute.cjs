// Run production TypeScript utilities in Node without adding a runtime transpiler dependency.
const fs = require('node:fs')
const ts = require('typescript')
const { performance } = require('node:perf_hooks')
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8')
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  module._compile(output, filename)
}
const { mockAnalyticsData } = require('../lib/mockData.ts')
const { filterAnalyticsData, aggregateMetrics, aggregateByChannel, aggregateBySegment, aggregateTrend } = require('../lib/analyticsApi.ts')

const label = process.argv[2] || 'current'
if (!/^[a-z0-9-]+$/.test(label)) throw new Error('Use a lowercase alphanumeric benchmark label')
const warmups = 2
const iterations = 5
function synthetic(count) {
  const sources = ['organic', 'paid', 'social', 'direct', 'referral']
  const segments = ['new', 'returning', 'premium']
  return Array.from({ length: count }, (_, i) => {
    const source = sources[i % 5], userType = segments[Math.floor(i / 5) % 3]
    const date = new Date(Date.UTC(2025, 0, 1 + (i * 17) % 90)).toISOString().slice(0, 10)
    const sessions = 10 + i % 5
    const visitorIds = Array.from({ length: 8 }, (_, j) => source + '-' + userType + '-' + (i * 7 + j) % 5000)
    return { id: 'synthetic-' + i, date, source, userType, visitorIds, uniqueVisitors: 8,
      sessions, pageViews: sessions * 4, bouncedSessions: 3, totalSessionDuration: sessions * 200,
      conversions: 1 + i % 3, revenue: (1 + i % 3) * 62, bounceRate: 3 / sessions, avgSessionDuration: 200 }
  })
}
function characterize(rows) {
  const ids = new Set()
  let sessions = 0, pageViews = 0
  for (const row of rows) {
    for (const id of row.visitorIds ?? []) ids.add(id)
    sessions += row.sessions ?? row.uniqueVisitors
    pageViews += row.pageViews
  }
  return { records: rows.length, uniqueVisitors: ids.size, sessions, pageViews }
}
const filters = { startDate: new Date('2025-01-01'), endDate: new Date('2025-01-31'), userType: 'new', source: 'paid' }
let sink
function measure(fn) {
  for (let i = 0; i < warmups; i++) sink = fn()
  const samples = []
  for (let i = 0; i < iterations; i++) {
    const start = performance.now()
    sink = fn()
    samples.push(performance.now() - start)
  }
  const sorted = [...samples].sort((a, b) => a - b)
  return { medianMs: sorted[Math.floor(iterations / 2)], p95Ms: sorted[Math.ceil(iterations * .95) - 1], samplesMs: samples }
}
const results = []
for (const size of ['demo', 1000, 10000, 50000, 100000]) {
  const rows = size === 'demo' ? mockAnalyticsData : synthetic(size)
  const operations = {
    filter: () => filterAnalyticsData(rows, filters),
    kpis: () => aggregateMetrics(rows),
    uniqueVisitors: () => { const ids = new Set(); for (const row of rows) for (const id of row.visitorIds) ids.add(id); return ids.size },
    channels: () => aggregateByChannel(rows),
    segments: () => aggregateBySegment(rows),
    dailyTrend: () => aggregateTrend(rows, 'daily'),
    weeklyTrend: () => aggregateTrend(rows, 'weekly'),
    combined: () => {
      const filtered = filterAnalyticsData(rows, filters)
      return [aggregateMetrics(filtered), aggregateByChannel(filtered), aggregateBySegment(filtered), aggregateTrend(filtered, 'daily'), aggregateTrend(filtered, 'weekly')]
    },
  }
  const timings = Object.fromEntries(Object.entries(operations).map(([name, fn]) => [name, measure(fn)]))
  results.push({ size, ...characterize(rows), timings })
  console.log(size, Object.fromEntries(Object.entries(timings).map(([key, value]) => [key, +value.medianMs.toFixed(2)])))
}
fs.mkdirSync('artifacts/performance', { recursive: true })
fs.writeFileSync('artifacts/performance/compute-' + label + '.json', JSON.stringify({
  environment: { node: process.version, platform: process.platform, arch: process.arch, cpu: require('node:os').cpus()[0]?.model },
  warmups, iterations, percentile: 'nearest rank', results,
}, null, 2))
