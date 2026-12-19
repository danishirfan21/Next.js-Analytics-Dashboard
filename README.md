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
npm ci
npm run dev
```

Open `http://127.0.0.1:3000`.

Use Node.js 24 LTS and npm 11. The repository includes an `.nvmrc` for version managers. Reporting data is deterministic and requires no API credentials. `NEXT_PUBLIC_GTM_ID` is optional and enables Google Tag Manager when set before building.

## Verify

```bash
npm run lint
npx tsc --noEmit
npm test -- --runInBand
npm run build
```

### Browser regression tests

```bash
npx playwright install chromium
npm run test:e2e
```

The suite starts its own Next.js server on port 3101 and runs Chromium desktop and mobile projects against the deterministic January demo data. On Linux CI, install system dependencies with `npx playwright install --with-deps chromium`. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an existing Chromium installation. Failure screenshots and traces are saved in `test-results/` and the HTML report in `playwright-report/`. Open it with `npx playwright show-report`.

Automated axe checks cover representative screens and filter controls. Manual assistive-technology testing remains necessary.

See [performance verification](docs/performance.md) for benchmark methodology, results and limitations.

## Deployment

The CI validation jobs run without deployment credentials. To opt into the GitHub Actions Vercel jobs, set the repository variable `VERCEL_ENABLED=true` and configure the `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` secrets. The production job runs on pushes to `main` and the preview job on same-repository pull requests. Vercel's Git integration can also deploy independently when the project is linked. Configure the project to avoid duplicate deployments if using both mechanisms. No live deployment is required for local verification.

## Reporting definitions

- Page views, revenue and conversion events are summed over matching records.
- Visitors are distinct IDs within the selected records. Records without IDs are treated as independent visitor counts; cross-record deduplication is unavailable for those records.
- Bounce rate is bounced sessions divided by sessions. Average session duration is total session seconds divided by sessions. When session counts are absent, the record's visitor count is used as the session weight.
- Events per visitor is conversion events divided by distinct visitors. One visitor can generate multiple events, so this value can exceed one. The dataset does not identify converted visitors and cannot support a unique-visitor conversion rate.
- Revenue per visitor is revenue divided by distinct visitors. Ratios with a zero denominator are unavailable.
- Weeks start on Monday in UTC. Boundary weeks include only records inside the selected inclusive date range. Unique visitors are recalculated for each bucket and are not additive across buckets or groups.
