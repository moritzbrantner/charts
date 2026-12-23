import { useState } from "react";

import { ChartPanel } from "@moritzbrantner/charts";
import { ChartLines } from "@moritzbrantner/charts/plain";
import "@moritzbrantner/charts/plain.css";

const sizes = [125, 250, 500, 1_000, 2_000];

const series = [
  {
    id: "pairs",
    label: "Every pair",
    points: sizes.map((x) => ({ x, y: (x * (x - 1)) / 2 })),
  },
  {
    id: "sorted",
    label: "Sorted first",
    points: sizes.map((x) => ({ x, y: Math.round(x * Math.log2(x)) })),
  },
];

/** The light chart for a few values per series, which needs neither an index nor Recharts. */
export function LineChartExample() {
  const [log, setLog] = useState(false);

  return (
    <section data-testid="line-chart-example">
      <ChartPanel
        title="Line chart"
        description="A few values per series, without Recharts or a density index."
      >
        <div className="grid gap-4">
          <label className="flex w-fit items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={log}
              onChange={(event) => setLog(event.target.checked)}
            />
            Log scale
          </label>
          <ChartLines
            ariaLabel="Comparisons by items"
            series={series}
            xLabel="Items"
            xScale={log ? "even" : "linear"}
            yLabel="Comparisons"
            yScale={log ? "log" : "linear"}
          />
        </div>
      </ChartPanel>
    </section>
  );
}
