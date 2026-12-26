import { useState } from "react";

import {
  ChartSampleSparkline,
  ChartValueModeSelector,
  type ChartDensityIndex,
  type ChartValueMode,
} from "@moritzbrantner/charts";

export function ValueModes({ index }: { index: ChartDensityIndex }) {
  const [valueMode, setValueMode] = useState<ChartValueMode>("average");
  const domain: [number, number] = [0, 86_400];
  const { samples } = index.getChartSeries({ targetBinCount: 120, valueMode, xDomain: domain });

  return (
    <>
      <ChartValueModeSelector value={valueMode} onValueChange={setValueMode} />
      <ChartSampleSparkline domain={domain} samples={samples} />
    </>
  );
}
