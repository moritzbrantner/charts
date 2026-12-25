import type { ExampleCodeId } from "./example-code";
import type { PlaygroundChartType } from "./model";

/** What each chart page shows, when to pick that chart, and which snippet draws it. */
export const chartPageInfo: Record<PlaygroundChartType, { code: ExampleCodeId; use: string }> = {
  area: { code: "trend", use: "One value over time, with the filled area showing its size." },
  bar: { code: "trend", use: "Counts or totals per time slot, read as separate amounts." },
  bubble: { code: "scatter", use: "Two values per reading, plus a third shown as dot size." },
  "calendar-heatmap": { code: "distribution", use: "One value per day, laid out by weekday." },
  candle: { code: "trend", use: "First, last, lowest and highest value of every time slot." },
  "circle-pack": { code: "hierarchy", use: "Parts inside parts, as nested circles." },
  combo: { code: "rolling", use: "A noisy series with its rolling average drawn on top." },
  "flame-graph": { code: "hierarchy", use: "Nested costs, such as time spent per function call." },
  funnel: { code: "business", use: "How many remain after each step of a process." },
  heatmap: { code: "distribution", use: "Where readings cluster, by time and by value." },
  histogram: { code: "distribution", use: "How often each range of values occurs." },
  icicle: { code: "hierarchy", use: "Parts inside parts, as stacked rows from the root down." },
  "indented-tree": { code: "hierarchy", use: "A hierarchy as an indented list with sizes." },
  line: { code: "trend", use: "One or more values over time." },
  "radial-tree": { code: "hierarchy", use: "A wide hierarchy, drawn outwards from its centre." },
  ridgeline: { code: "distribution", use: "The spread of values in several groups, side by side." },
  scatter: { code: "scatter", use: "Two values per reading, to see whether they move together." },
  stacked: { code: "legend", use: "A total per time slot, split into its groups." },
  sunburst: { code: "hierarchy", use: "Parts inside parts, as rings around a centre." },
  tree: { code: "hierarchy", use: "Who belongs to whom, with branches from left to right." },
  treemap: { code: "hierarchy", use: "Shares of a whole as rectangles. Click one to open it." },
  waterfall: { code: "business", use: "How gains and losses lead from one total to the next." },
};
