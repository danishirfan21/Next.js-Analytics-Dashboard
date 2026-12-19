# Trace performance verification

## Method

Measurements were made on Windows x64, Intel Core i7-7700HQ, Node 26.13.1 and Chrome 159.0.8154.107. Both production servers ran on Node 26.13.1. The baseline build was created on Node 24.16.0 and the optimized build on Node 26.13.1, so browser differences cannot be attributed solely to application changes.

Lighthouse ran three times per route with the desktop preset, simulated 40 ms RTT, 10,240 Kbps throughput and CPU multiplier 1. Its emulated viewport was 1350 × 940. The comparison uses medians. Separate Playwright measurements used a 1440 × 1000 light viewport without throttling. Each interaction had two warmups and five measured one-way actions, waiting for the resulting UI state. Reset actions were outside the timed interval. Timings include Playwright overhead. JavaScript resource sizes come from browser Resource Timing on fresh pages.

The Node benchmark runs the production TypeScript utilities using the installed TypeScript compiler. Each operation has two warmups and five measured iterations. Median and nearest-rank p95 are recorded. With five samples, p95 is the maximum. Data generation is excluded from timing. Combined computation filters to January 2025, new customers and paid traffic, then calculates KPIs, channel and segment summaries and both trends. Other aggregation benchmarks use all rows. The standalone deduplication measurement builds a Set of visitor IDs.

| Dataset | Records | Unique visitors | Sessions | Page views |
| --- | ---: | ---: | ---: | ---: |
| Demo | 465 | 1,858 | 27,509 | 108,086 |
| Synthetic | 1,000 | 8,000 | 12,000 | 48,000 |
| Synthetic | 10,000 | 65,000 | 120,000 | 480,000 |
| Synthetic | 50,000 | 75,000 | 600,000 | 2,400,000 |
| Synthetic | 100,000 | 75,000 | 1,200,000 | 4,800,000 |

Synthetic records span 90 dates, five sources and three segments, with overlapping visitor IDs. They are generated only by the benchmark script and never added to the dashboard.

## Results

Full before/after medians, absolute and percentage differences and computation p95 values are in [comparisons](../artifacts/performance/comparisons.md). Raw samples and environment settings are in the four JSON files alongside it.

The clearest improvement was trend aggregation. The original bucket builder copied its entire array for each new record, creating quadratic allocation within a bucket. Appending to the existing bucket reduced 100,000-record weekly median time from 3,569 to 683 ms (81% less), and daily time from 721 to 254 ms (65% less). At that scale KPI aggregation fell from 160 to 128 ms. The new single-pass KPI calculation avoids intermediate flattened visitor arrays. Some operations became slower, including standalone deduplication and several smaller-data measurements.

The dashboard now memoizes parsed filters by serialized URL parameters, computes summaries only on screens that use them, and reuses the daily trend when possible. A Jest regression test verifies reuse on equivalent parameters and recomputation on change. This establishes avoided computation, without claiming a measured React commit-time reduction.

Across the four routes, optimized median LCP was approximately 755–864 ms and CLS was zero in these runs. TBT varied considerably, including an increase on the overview. Client navigation median moved from 174 to 144 ms, while filter application moved from 74 to 73 ms and sorting from 62 to 63 ms. These small browser samples do not establish a general responsiveness improvement. The Next.js build reported approximately 207 kB first-load JavaScript for each reporting route before and after. Resource Timing showed roughly 211 kB transferred, with a 40-byte increase after the change.

## Validation and limitations

The production builds, TypeScript, ESLint, 40 Jest tests and 32 Playwright tests passed. The browser suite covers desktop and mobile reporting workflows, theme persistence and targeted accessibility checks.

The large datasets were tested in Node utility benchmarks only. Browser interaction measurements used the existing demo data. They do not demonstrate that the dashboard can render 100,000 records interactively. Results are local lab measurements, with no field telemetry, mobile performance profiling or isolated React profiler measurements. Garbage collection, machine load and test automation affect timings. Repeated runs may differ.

Supported portfolio wording can describe benchmarking deterministic datasets up to 100,000 analytics records and reducing weekly aggregation time by approximately 81% in this local benchmark. Avoid claiming a comparable end-to-end speedup or production-scale capacity.

## Reproduction

Install dependencies with `npm ci` and Chromium with `npx playwright install chromium`. Run the following from the repository root.

```sh
npm run bench:compute -- optimized
npm run build
npm run start -- --hostname 127.0.0.1 --port 3102
```

In a second terminal, run `npm run bench:browser -- optimized`. The default URL is `http://127.0.0.1:3102`. Set `BENCHMARK_URL` to use another server and `CHROME_PATH` to use an installed Chrome binary. The browser benchmark launches Chrome repeatedly for Lighthouse and may take several minutes. Disable external analytics when building the benchmark server by leaving `NEXT_PUBLIC_GTM_ID` unset.

For a before/after comparison, use a separate worktree at baseline commit `23bb8a0`, copy the benchmark scripts from this revision into it, and install the benchmark dev dependencies `lighthouse@12` and `chrome-launcher@1` there without saving them. Build and start the baseline on port 3103, run the scripts with label `baseline` and set `BENCHMARK_URL` to that port for the browser run. Copy the resulting baseline JSON files into this repository's `artifacts/performance` directory. Run `npm run bench:report` to regenerate the comparison. Use the same Node, browser and build environment for both revisions and avoid concurrent workloads.
