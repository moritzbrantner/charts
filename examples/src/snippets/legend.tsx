import { Bar, BarChart, Tooltip, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartSeriesLegend,
  ChartWithLegend,
  createGroupedChartRenderData,
  useChartSeriesVisibility,
  type ChartDensityIndex,
} from "@moritzbrantner/charts";

export function StackedByPlan({ index }: { index: ChartDensityIndex<{ plan: string }> }) {
  const grouped = index.getGroupedChartSeries({
    groupBy: { property: "plan" },
    targetBinCount: 72,
    valueMode: "count",
    xDomain: [0, 86_400],
  });
  const { rows } = createGroupedChartRenderData(grouped);
  const items = grouped.groups.map((group, position) => ({
    color: `var(--chart-${position + 1})`,
    id: group.key,
    label: group.label,
  }));
  const visibility = useChartSeriesVisibility({ itemIds: items.map((item) => item.id) });

  return (
    <ChartWithLegend
      legend={
        <ChartSeriesLegend
          hiddenIds={visibility.hiddenIds}
          items={items}
          onHiddenIdsChange={visibility.setHiddenIds}
        />
      }
    >
      <ChartContainer className="h-72 w-full" config={{}}>
        <BarChart data={rows}>
          <XAxis dataKey="label" minTickGap={26} />
          <YAxis width={48} />
          <Tooltip />
          {items
            .filter((item) => visibility.isVisible(item.id))
            .map((item) => (
              <Bar key={item.id} dataKey={item.id} fill={item.color} stackId="plan" />
            ))}
        </BarChart>
      </ChartContainer>
    </ChartWithLegend>
  );
}
