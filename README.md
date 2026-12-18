# Trace - Business Analytics Platform

Trace is a polished four-screen business reporting demo built with Next.js, TypeScript, Tailwind CSS, and Recharts. It uses a deterministic fictional dataset so all visualizations and calculations are reproducible.

## Reporting screens

- `/` - Performance overview with KPI strip, traffic trends, acquisition and segment summaries.
- `/acquisition` - Channel performance with working metric selector and sortable table.
- `/customers` - Segment shares and detailed segment reporting.
- `/engagement` - Traffic, bounce rate, session duration and conversion trends with daily/weekly controls.

## Features

- URL-backed global date, customer, and channel filters.
- Visitor-level deduplication across reporting periods.
- Weighted bounce rate and session-duration calculations.
- Functional Recharts tooltips, selectors, charts, and sortable reporting tables.
- Google Tag Manager integration configured through `NEXT_PUBLIC_GTM_ID`.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3000`.

## Verify

```bash
npm run lint
npx tsc --noEmit
npm test -- --runInBand
npm run build
```

See [the manual review guide](docs/manual-review-guide.md) for architecture, metric definitions, acceptance checks, and known limitations.
