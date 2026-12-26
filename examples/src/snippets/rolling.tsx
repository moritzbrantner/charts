import { Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  createChartRenderData,
  createRollingChartSeries,
  getChartThresholdAnnotations,
  type ChartDensityIndex,
} from "@moritzbrantner/charts";

export function RollingAverage({ index }: { index: ChartDensityIndex }) {
  const { samples } = index.getChartSeries({ targetBinCount: 96, xDomain: [0, 86_400] });
  const rolling = createRollingChartSeries(samples, { accessor: "average", windowSize: 9 });
  const above = getChartThresholdAnnotations(samples, 125, { accessor: "average" });
  const { rows } = createChartRenderData(samples, { derived: { rolling }, modes: ["average"] });

  return (
    <figure>
      <ChartContainer
        className="h-72 w-full"
        config={{
          average: { color: "var(--chart-1)", label: "Average" },
          rolling: { color: "var(--chart-2)", label: "Rolling average" },
        }}
      >
        <LineChart data={rows}>
          <XAxis dataKey="label" minTickGap={26} />
          <YAxis width={48} />
          <Tooltip />
          <Line dataKey="average" dot={false} stroke="var(--color-average)" strokeOpacity={0.5} />
          <Line dataKey="rolling" dot={false} stroke="var(--color-rolling)" strokeWidth={3} />
        </LineChart>
      </ChartContainer>
      <figcaption>Above 125 in {above.length} time ranges</figcaption>
    </figure>
  );
}
