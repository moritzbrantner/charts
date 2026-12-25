import { createChartRenderData, type ChartDensityIndex } from "@moritzbrantner/charts";

export function rowsWithGaps(index: ChartDensityIndex) {
  const { samples } = index.getChartSeries({
    includeEmptyBins: true,
    targetBinCount: 120,
    xDomain: [0, 86_400],
  });

  // "preserve" keeps the gap, "connect" joins its edges, "zero-fill" draws zero.
  // `annotations` lists where the gaps are, so a chart can mark them.
  const { annotations, rows } = createChartRenderData(samples, {
    gapBehavior: "connect",
    modes: ["average"],
  });

  return { annotations, rows };
}
