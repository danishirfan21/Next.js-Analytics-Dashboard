# Performance comparisons

Times are milliseconds. Delta is optimized minus baseline, relative to baseline. Negative values indicate less time.

## Computation

| Records | Operation | Baseline median | Optimized median | Difference | Change | Baseline p95 | Optimized p95 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| demo | filter | 0.11 | 0.09 | -0.02 | -19.4% | 0.35 | 0.58 |
| demo | kpis | 3.30 | 2.22 | -1.08 | -32.8% | 5.23 | 2.43 |
| demo | uniqueVisitors | 1.84 | 3.10 | 1.26 | 68.3% | 2.68 | 4.31 |
| demo | channels | 3.99 | 1.93 | -2.06 | -51.7% | 4.42 | 3.85 |
| demo | segments | 2.16 | 2.83 | 0.67 | 30.8% | 4.10 | 3.16 |
| demo | dailyTrend | 12.62 | 17.39 | 4.78 | 37.9% | 15.38 | 19.78 |
| demo | weeklyTrend | 9.11 | 7.96 | -1.16 | -12.7% | 14.02 | 8.91 |
| demo | combined | 10.36 | 15.15 | 4.79 | 46.3% | 12.01 | 16.50 |
| 1000 | filter | 0.17 | 0.29 | 0.12 | 69.2% | 0.26 | 0.38 |
| 1000 | kpis | 1.97 | 1.64 | -0.33 | -16.6% | 2.06 | 1.84 |
| 1000 | uniqueVisitors | 1.92 | 2.82 | 0.89 | 46.5% | 2.43 | 5.03 |
| 1000 | channels | 1.74 | 2.88 | 1.14 | 65.4% | 2.79 | 3.05 |
| 1000 | segments | 2.52 | 2.63 | 0.12 | 4.7% | 3.06 | 3.56 |
| 1000 | dailyTrend | 24.97 | 34.64 | 9.68 | 38.8% | 28.82 | 38.11 |
| 1000 | weeklyTrend | 13.15 | 15.07 | 1.92 | 14.6% | 15.95 | 18.33 |
| 1000 | combined | 1.78 | 2.06 | 0.28 | 15.5% | 1.91 | 2.50 |
| 10000 | filter | 2.61 | 2.60 | -0.01 | -0.4% | 4.65 | 2.73 |
| 10000 | kpis | 26.03 | 19.32 | -6.72 | -25.8% | 30.01 | 22.01 |
| 10000 | uniqueVisitors | 11.02 | 15.89 | 4.86 | 44.1% | 12.69 | 18.75 |
| 10000 | channels | 19.10 | 24.57 | 5.47 | 28.6% | 21.17 | 32.88 |
| 10000 | segments | 15.25 | 22.40 | 7.15 | 46.9% | 15.85 | 25.33 |
| 10000 | dailyTrend | 49.83 | 64.33 | 14.49 | 29.1% | 50.55 | 67.74 |
| 10000 | weeklyTrend | 91.29 | 105.12 | 13.83 | 15.2% | 92.65 | 147.71 |
| 10000 | combined | 4.50 | 9.56 | 5.06 | 112.4% | 4.93 | 13.88 |
| 50000 | filter | 5.87 | 6.82 | 0.95 | 16.2% | 6.49 | 7.12 |
| 50000 | kpis | 64.13 | 77.92 | 13.79 | 21.5% | 120.90 | 95.14 |
| 50000 | uniqueVisitors | 42.64 | 64.34 | 21.69 | 50.9% | 50.98 | 64.80 |
| 50000 | channels | 101.45 | 113.98 | 12.53 | 12.3% | 106.31 | 122.18 |
| 50000 | segments | 84.11 | 99.46 | 15.35 | 18.3% | 84.81 | 116.35 |
| 50000 | dailyTrend | 278.62 | 183.44 | -95.18 | -34.2% | 293.23 | 323.27 |
| 50000 | weeklyTrend | 1011.70 | 453.37 | -558.33 | -55.2% | 1069.39 | 533.90 |
| 50000 | combined | 25.76 | 29.98 | 4.22 | 16.4% | 27.51 | 42.61 |
| 100000 | filter | 9.92 | 11.37 | 1.45 | 14.7% | 10.02 | 12.39 |
| 100000 | kpis | 159.96 | 128.49 | -31.46 | -19.7% | 163.91 | 149.35 |
| 100000 | uniqueVisitors | 78.89 | 111.31 | 32.41 | 41.1% | 84.52 | 127.43 |
| 100000 | channels | 197.42 | 213.52 | 16.11 | 8.2% | 205.61 | 264.04 |
| 100000 | segments | 159.23 | 147.41 | -11.82 | -7.4% | 161.05 | 152.92 |
| 100000 | dailyTrend | 721.07 | 253.64 | -467.43 | -64.8% | 749.91 | 285.46 |
| 100000 | weeklyTrend | 3569.22 | 683.25 | -2885.97 | -80.9% | 3794.50 | 727.60 |
| 100000 | combined | 63.49 | 49.38 | -14.10 | -22.2% | 68.29 | 50.18 |

## Lighthouse desktop

Median of three independent runs per route.

| Route | Metric | Baseline | Optimized | Difference | Change |
| --- | --- | ---: | ---: | ---: | ---: |
| / | lcpMs | 827.43 | 864.13 | 36.70 | 4.4% |
| / | cls | 0.00 | 0.00 | 0.00 | — |
| / | tbtMs | 140.50 | 320.11 | 179.61 | 127.8% |
| / | fcpMs | 408.17 | 422.08 | 13.91 | 3.4% |
| / | jsTransferBytes | 213638.00 | 213678.00 | 40.00 | 0.0% |
| /acquisition | lcpMs | 779.87 | 792.42 | 12.55 | 1.6% |
| /acquisition | cls | 0.00 | 0.00 | 0.00 | — |
| /acquisition | tbtMs | 142.50 | 138.00 | -4.50 | -3.2% |
| /acquisition | fcpMs | 390.97 | 386.82 | -4.15 | -1.1% |
| /acquisition | jsTransferBytes | 213638.00 | 213678.00 | 40.00 | 0.0% |
| /customers | lcpMs | 751.83 | 755.44 | 3.61 | 0.5% |
| /customers | cls | 0.00 | 0.00 | 0.00 | — |
| /customers | tbtMs | 137.00 | 64.50 | -72.50 | -52.9% |
| /customers | fcpMs | 393.83 | 393.58 | -0.25 | -0.1% |
| /customers | jsTransferBytes | 213638.00 | 213678.00 | 40.00 | 0.0% |
| /engagement | lcpMs | 843.74 | 828.99 | -14.76 | -1.7% |
| /engagement | cls | 0.00 | 0.00 | 0.00 | — |
| /engagement | tbtMs | 167.00 | 173.00 | 6.00 | 3.6% |
| /engagement | fcpMs | 390.02 | 394.93 | 4.91 | 1.3% |
| /engagement | jsTransferBytes | 213638.00 | 213678.00 | 40.00 | 0.0% |

## Browser interactions

One-way action to visible state, including Playwright overhead.

| Workflow | Baseline median | Optimized median | Difference | Change | Baseline p95 | Optimized p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| clientNavigation | 173.82 | 143.75 | -30.06 | -17.3% | 193.26 | 219.41 |
| filterToRender | 73.80 | 72.97 | -0.83 | -1.1% | 86.16 | 117.34 |
| metricSwitch | 90.45 | 88.28 | -2.17 | -2.4% | 94.71 | 96.40 |
| granularitySwitch | 94.00 | 92.63 | -1.37 | -1.5% | 97.01 | 101.27 |
| chartPin | 67.48 | 61.40 | -6.08 | -9.0% | 71.82 | 67.68 |
| tableSort | 62.04 | 63.28 | 1.24 | 2.0% | 65.58 | 65.46 |

## JavaScript resources

| Route | Baseline transferred bytes | Optimized transferred bytes | Baseline decoded bytes | Optimized decoded bytes |
| --- | ---: | ---: | ---: | ---: |
| / | 211288 | 211328 | 756033 | 756138 |
| /acquisition | 211288 | 211328 | 756033 | 756138 |
| /customers | 211288 | 211328 | 756033 | 756138 |
| /engagement | 211287 | 211327 | 756032 | 756137 |
