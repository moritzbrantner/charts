import {
  ChartBoxPlotSvg,
  ChartCalendarHeatmapSvg,
  ChartHeatmapGrid,
  ChartRidgelineSvg,
  createChartBoxPlotData,
  createChartCalendarHeatmapData,
  createChartRidgelineData,
  type ChartDensityIndex,
} from "@moritzbrantner/charts";

export function Distributions({ index }: { index: ChartDensityIndex<{ plan: string }> }) {
  const xDomain: [number, number] = [0, 86_400];
  const heatmap = index.getHeatmap({ xBinCount: 36, xDomain, yBinCount: 12 });
  const { points } = index.getChartPoints({ maxPoints: 20_000, xDomain });
  const { samples } = index.getChartSeries({
    percentiles: ["p25", "p50", "p75"],
    targetBinCount: 24,
    xDomain,
  });

  return (
    <>
      <ChartHeatmapGrid cells={heatmap.cells} />
      {/* x counts seconds, so one calendar day is 86,400 of them. */}
      <ChartCalendarHeatmapSvg data={createChartCalendarHeatmapData(points, { dayMs: 86_400 })} />
      <ChartRidgelineSvg
        data={createChartRidgelineData(points, {
          bucketCount: 24,
          groupBy: { property: "plan" },
        })}
      />
      <ChartBoxPlotSvg data={createChartBoxPlotData(samples)} />
    </>
  );
}

/** Rows for a histogram in any bar chart. */
export function histogramRows(index: ChartDensityIndex) {
  const { buckets } = index.getHistogram({ bucketCount: 24, valueAccessor: "y" });

  return buckets.map((bucket) => ({ count: bucket.pointCount, from: bucket.value0 }));
}
