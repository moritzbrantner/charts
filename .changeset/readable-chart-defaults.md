---
"@moritzbrantner/charts": patch
---

Charts are easier to read without extra configuration:

- Recharts axis labels and tooltips follow the theme again, so both stay readable in dark mode.
- `ChartPanel`, `ChartContainer` and `BinnedChart` shrink with a grid column, so a phone no longer cuts off the chart.
- A focused chart shows a focus ring.
- `ChartHeatmapGrid`, `ChartCalendarHeatmapSvg`, `ChartRidgelineSvg` and `ChartBoxPlotSvg` have larger axis text, which grows further in narrow containers. The first and last tick labels are no longer cut off.
