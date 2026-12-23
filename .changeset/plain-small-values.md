---
"@moritzbrantner/charts": patch
---

`ChartLines` and `ChartBars` print values below one with three digits instead of two decimals. A value such as 0.001 no longer reads as 0, and no two axis ticks have the same label.
