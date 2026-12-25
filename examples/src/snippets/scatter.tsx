import { ChartScatterSvg, type ChartDensityIndex } from "@moritzbrantner/charts";

export function Bubbles({ index }: { index: ChartDensityIndex }) {
  const series = index.getScatter({
    maxPoints: 2_000,
    // Leave this out for a plain scatter plot.
    sizeAccessor: { metric: "revenue" },
    xDomain: [0, 86_400],
  });

  return <ChartScatterSvg ariaLabel="Revenue by time and load" series={series} />;
}
