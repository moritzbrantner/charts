import {
  ChartBackendStatus,
  ChartSampleSparkline,
  useProgressiveChartDensity,
  type ChartSeriesPoint,
} from "@moritzbrantner/charts";

const options = { progressive: { warmup: "manual" as const } };

export function ProgressiveChart({ points }: { points: ChartSeriesPoint[] }) {
  // The chart draws with JavaScript at once and uses WebAssembly when that is ready.
  const { index, status, warmWasmNow } = useProgressiveChartDensity(points, options);
  const domain: [number, number] = [0, 86_400];
  const { samples } = index.getChartSeries({ targetBinCount: 96, xDomain: domain });

  return (
    <>
      <ChartSampleSparkline domain={domain} samples={samples} />
      <ChartBackendStatus status={status} onWarmNow={warmWasmNow} />
    </>
  );
}
