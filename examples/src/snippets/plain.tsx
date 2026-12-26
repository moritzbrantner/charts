import { ChartLines } from "@moritzbrantner/charts/plain";
import "@moritzbrantner/charts/plain.css";

const series = [
  {
    id: "pairs",
    label: "Every pair",
    points: [
      { x: 125, y: 7_750 },
      { x: 500, y: 124_750 },
      { x: 2_000, y: 1_999_000 },
    ],
  },
  {
    id: "sorted",
    label: "Sorted first",
    points: [
      { x: 125, y: 871 },
      { x: 500, y: 4_483 },
      { x: 2_000, y: 21_932 },
    ],
  },
];

export function Comparisons() {
  return (
    <ChartLines
      ariaLabel="Comparisons by items"
      series={series}
      xLabel="Items"
      yLabel="Comparisons"
      yScale="log"
    />
  );
}
