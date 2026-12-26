import {
  ChartFunnelSvg,
  ChartWaterfallSvg,
  createChartFunnelData,
  createChartWaterfallData,
} from "@moritzbrantner/charts";

const revenue = createChartWaterfallData([
  { label: "Baseline", value: 120 },
  { label: "Expansion", value: 42 },
  { label: "Credits", value: -18 },
]);

const signups = createChartFunnelData([
  { label: "Visits", value: 1_000 },
  { label: "Trials", value: 620 },
  { label: "Paid", value: 180 },
]);

export function RevenueAndSignups() {
  return (
    <>
      <ChartWaterfallSvg data={revenue} formatValue={(value) => `$${value}`} />
      <ChartFunnelSvg data={signups} />
    </>
  );
}
