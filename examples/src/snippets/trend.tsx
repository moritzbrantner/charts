import { useState } from "react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

import { BinnedChart, createChartDensityIndex } from "@moritzbrantner/charts";
import "@moritzbrantner/charts/styles.css";

// One reading per second for a day. Build the index once, outside the component.
const readings = Array.from({ length: 86_400 }, (_, second) => ({
  id: `reading-${second}`,
  x: second,
  y: 100 + 30 * Math.sin(second / 9_000) + 10 * Math.sin(second * 12.9),
}));
const index = createChartDensityIndex(readings);
const wholeDay: [number, number] = [0, 86_400];

export function Trend() {
  const [view, setView] = useState(wholeDay);

  // Drag to move, Shift-drag or Ctrl-scroll to zoom, double-click to reset.
  return (
    <BinnedChart
      chartClassName="h-72 w-full"
      config={{ average: { color: "var(--chart-1)", label: "Average" } }}
      domain={view}
      fullDomain={wholeDay}
      index={index}
      onDomainChange={setView}
      renderDataOptions={{ modes: ["average"], xLabel: (bin) => `${Math.round(bin.x / 60)} min` }}
      valueMode="average"
    >
      {({ rows }) => (
        <AreaChart data={rows}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" minTickGap={26} />
          <YAxis width={48} />
          <Tooltip />
          <Area
            dataKey="average"
            fill="var(--color-average)"
            isAnimationActive={false}
            stroke="var(--color-average)"
          />
        </AreaChart>
      )}
    </BinnedChart>
  );
}
