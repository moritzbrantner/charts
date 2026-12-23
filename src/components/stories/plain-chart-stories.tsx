import { ChartLines } from "../../plain";
import "../../../plain.css";

import { StoryFrame } from "./story-support";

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

export function LineChartStory() {
  return (
    <StoryFrame title="Line chart">
      <ChartLines
        ariaLabel="Comparisons by items"
        series={series}
        xLabel="Items"
        yLabel="Comparisons"
      />
      <ChartLines
        ariaLabel="Comparisons by items, log scale"
        series={series}
        xLabel="Items"
        xScale="even"
        yLabel="Comparisons"
        yScale="log"
      />
    </StoryFrame>
  );
}
