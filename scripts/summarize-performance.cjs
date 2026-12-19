const fs = require('node:fs')
const dir = 'artifacts/performance/'
const read = name => JSON.parse(fs.readFileSync(dir + name + '.json', 'utf8'))
const before = read('compute-baseline'), after = read('compute-optimized')
const browserBefore = read('browser-baseline'), browserAfter = read('browser-optimized')
const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
const fmt = n => Number(n).toFixed(2)
const delta = (a, b) => a === 0 ? '—' : ((b - a) / a * 100).toFixed(1) + '%'
const lines = [
  '# Performance comparisons',
  '',
  'Times are milliseconds. Delta is optimized minus baseline, relative to baseline. Negative values indicate less time.',
  '',
  '## Computation',
  '',
  '| Records | Operation | Baseline median | Optimized median | Difference | Change | Baseline p95 | Optimized p95 |',
  '| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
]
for (let i = 0; i < before.results.length; i++) {
  const b = before.results[i], a = after.results[i]
  for (const key of Object.keys(b.timings)) {
    const x = b.timings[key], y = a.timings[key]
    lines.push(`| ${b.size} | ${key} | ${fmt(x.medianMs)} | ${fmt(y.medianMs)} | ${fmt(y.medianMs - x.medianMs)} | ${delta(x.medianMs, y.medianMs)} | ${fmt(x.p95Ms)} | ${fmt(y.p95Ms)} |`)
  }
}
lines.push('', '## Lighthouse desktop', '', 'Median of three independent runs per route.', '',
  '| Route | Metric | Baseline | Optimized | Difference | Change |', '| --- | --- | ---: | ---: | ---: | ---: |')
for (let i = 0; i < browserBefore.loads.length; i++) {
  const b = browserBefore.loads[i], a = browserAfter.loads[i]
  for (const key of ['lcpMs', 'cls', 'tbtMs', 'fcpMs', 'jsTransferBytes']) {
    const x = median(b.samples.map(s => s[key])), y = median(a.samples.map(s => s[key]))
    lines.push(`| ${b.route} | ${key} | ${fmt(x)} | ${fmt(y)} | ${fmt(y - x)} | ${delta(x, y)} |`)
  }
}
lines.push('', '## Browser interactions', '', 'One-way action to visible state, including Playwright overhead.', '',
  '| Workflow | Baseline median | Optimized median | Difference | Change | Baseline p95 | Optimized p95 |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |')
for (const key of Object.keys(browserBefore.timings)) {
  const x = browserBefore.timings[key], y = browserAfter.timings[key]
  lines.push(`| ${key} | ${fmt(x.median)} | ${fmt(y.median)} | ${fmt(y.median - x.median)} | ${delta(x.median, y.median)} | ${fmt(x.p95)} | ${fmt(y.p95)} |`)
}
lines.push('', '## JavaScript resources', '', '| Route | Baseline transferred bytes | Optimized transferred bytes | Baseline decoded bytes | Optimized decoded bytes |',
  '| --- | ---: | ---: | ---: | ---: |')
for (let i = 0; i < browserBefore.bundles.length; i++) {
  const b = browserBefore.bundles[i], a = browserAfter.bundles[i]
  lines.push(`| ${b.route} | ${b.transferBytes} | ${a.transferBytes} | ${b.decodedBytes} | ${a.decodedBytes} |`)
}
fs.writeFileSync(dir + 'comparisons.md', lines.join('\n') + '\n')
