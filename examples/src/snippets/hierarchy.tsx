import {
  ChartFlameGraphSvg,
  ChartSunburstSvg,
  ChartTreemapSvg,
  createChartFlameGraphLayout,
  createChartSunburstLayout,
  createChartTreemapLayout,
  type ChartHierarchyNode,
} from "@moritzbrantner/charts";

const plans: ChartHierarchyNode = {
  children: [
    {
      children: [
        { label: "Direct", value: 120 },
        { label: "Partner", value: 45 },
      ],
      label: "Starter",
    },
    { label: "Enterprise", value: 210 },
  ],
  label: "All plans",
};

const size = { height: 320, width: 640 };

// Icicle, circle pack, tree, radial tree and indented tree work the same way.
export function PlanShares() {
  return (
    <>
      <ChartTreemapSvg data={createChartTreemapLayout(plans, size)} zoomable />
      <ChartSunburstSvg data={createChartSunburstLayout(plans, { outerRadius: 160 })} />
      <ChartFlameGraphSvg data={createChartFlameGraphLayout(plans, size)} />
    </>
  );
}
