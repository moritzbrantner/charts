import { Tooltip } from "recharts";

import { formatCompact } from "./data";

/** Rounds the values, so a tooltip reads "146.2" instead of "146.23423105". */
export function ExampleTooltip() {
  return <Tooltip formatter={(value) => formatTooltipValue(value)} />;
}

function formatTooltipValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map(formatTooltipValue).join(" to ");
  }

  if (typeof value === "number") {
    return formatCompact(value);
  }

  return typeof value === "string" ? value : "no value";
}
