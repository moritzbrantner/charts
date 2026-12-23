import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";

import { ChartBars, ChartLines, type ChartLineSeries, type ChartLinesProps } from "./plain";

const series: ChartLineSeries[] = [
  {
    id: "grid",
    label: "Grid",
    points: [
      { x: 100, y: 40 },
      { x: 200, y: 80 },
      { x: 400, y: 160 },
    ],
  },
  {
    id: "naive",
    label: "Naive",
    points: [
      { x: 100, y: 100 },
      { x: 200, y: 400 },
      { x: 400, y: 1_600 },
    ],
  },
];

function lines(props: Partial<ChartLinesProps> = {}) {
  const { container } = render(
    <ChartLines ariaLabel="Checks by objects" series={series} xLabel="Objects" {...props} />,
  );
  const texts = (selector: string) =>
    [...container.querySelectorAll(selector)].map((element) => element.textContent);
  const coordinates = [...container.querySelectorAll("polyline")].map((line) =>
    line
      .getAttribute("points")!
      .split(" ")
      .map((pair) => pair.split(",").map(Number)),
  );
  return { container, coordinates, texts };
}

describe("ChartLines", () => {
  test("places values in proportion to zero and the top tick", () => {
    const { coordinates, texts } = lines({ height: 200 });

    expect(texts(".charts-plain__scale span")).toEqual(["0", "500", "1,000", "1,500", "2,000"]);
    expect(coordinates[1]).toEqual([
      [25, 190],
      [50, 160],
      [100, 40],
    ]);
  });

  test("spreads doubling sizes evenly on request", () => {
    const { coordinates } = lines({ xScale: "even" });

    expect(coordinates[0]!.map(([x]) => x)).toEqual([0, 50, 100]);
  });

  test("steps by powers of ten on a log scale and keeps zero on the baseline", () => {
    const points = [0, 1, 100, 10_000].map((y, x) => ({ x, y }));
    const { coordinates, texts } = lines({
      height: 100,
      series: [{ id: "a", label: "A", points }],
      yScale: "log",
    });

    expect(texts(".charts-plain__scale span")).toEqual(["1", "10", "100", "1K", "10K"]);
    expect(coordinates[0]!.map(([, y]) => y)).toEqual([100, 100, 50, 0]);
  });

  test("covers every value with its ticks, whatever the magnitude", () => {
    let state = 7;
    const random = () => (state = (state * 48_271) % 2_147_483_647) / 2_147_483_647;

    for (let round = 0; round < 200; round += 1) {
      const points = Array.from({ length: 5 }, (_, index) => ({
        x: index + 1,
        y: 10 ** (random() * 14 - 4),
      }));
      for (const yScale of ["linear", "log"] as const) {
        const markup = renderToStaticMarkup(
          <ChartLines
            ariaLabel="Random"
            height={100}
            series={[{ id: "a", label: "A", points }]}
            xLabel="Size"
            yScale={yScale}
          />,
        );
        const heights = /points="([^"]+)"/
          .exec(markup)![1]!
          .split(" ")
          .map((pair) => Number(pair.split(",")[1]));

        // Inside the plot, and higher values are never lower on it.
        expect(Math.min(...heights)).toBeGreaterThanOrEqual(-1e-6);
        expect(Math.max(...heights)).toBeLessThanOrEqual(100 + 1e-6);
        const byValue = heights.map((height, index) => ({ height, y: points[index]!.y }));
        byValue.sort((left, right) => left.y - right.y);
        byValue.slice(1).forEach(({ height }, index) => {
          expect(height).toBeLessThanOrEqual(byValue[index]!.height + 1e-9);
        });
      }
    }
  });

  test("labels every tick differently and correctly, whatever the magnitude", () => {
    const units: Record<string, number> = { "": 1, B: 1e9, K: 1e3, M: 1e6, T: 1e12 };

    for (const factor of [1, 1.7, 2.4, 4.9, 9.9]) {
      for (let exponent = -7; exponent <= 12; exponent += 1) {
        const largest = factor * 10 ** exponent;
        const points = [largest / 30_000, largest].map((y, x) => ({ x, y }));
        for (const yScale of ["linear", "log"] as const) {
          const { container, texts } = lines({
            series: [{ id: "a", label: "A", points }],
            yScale,
          });
          const labels = texts(".charts-plain__scale span").map((text) => text!);
          const values = labels.map((label) => {
            const [, digits, unit] = /^([\d,.]+)([KMBT]?)$/.exec(label)!;
            return Number(digits!.replaceAll(",", "")) * units[unit!]!;
          });

          expect(new Set(labels).size, labels.join(" ")).toBe(labels.length);
          values.slice(2).forEach((value, index) => {
            const [low, middle] = [values[index]!, values[index + 1]!];
            // Evenly spaced on their scale, so no label is rounded away from its line.
            if (yScale === "linear") expect((value - middle) / (middle - low)).toBeCloseTo(1, 6);
            else expect((value * low) / middle ** 2).toBeCloseTo(1, 6);
          });
          expect(values.at(-1)).toBeGreaterThanOrEqual(largest * (1 - 1e-9));
          container.remove();
        }
      }
    }
  });

  test("keeps small values readable in the legend, on the axis and at the line ends", () => {
    const { texts } = lines({
      series: [
        {
          id: "a",
          label: "A",
          points: [
            { x: 0.001, y: 0.0004 },
            { x: 0.002, y: 0.001234 },
          ],
        },
      ],
      xLabel: "Seconds",
    });

    expect(texts("figcaption")).toEqual(["Seconds 0.002A 0.00123"]);
    expect(texts(".charts-plain__scale span")).toEqual(["0", "0.0005", "0.001", "0.0015"]);
    expect(texts(".charts-plain__ends span")).toEqual(["0.00123"]);
    expect(texts(".charts-plain__sizes span")).toEqual(["0.001", "0.002"]);
  });

  test("reads out every series at the nearest size with the pointer and the arrow keys", () => {
    const { texts } = lines();
    const reader = screen.getByRole("slider", { name: "Objects" });
    vi.spyOn(reader, "getBoundingClientRect").mockReturnValue(new DOMRect(2, 0, 416, 216));

    expect(screen.getByRole("img", { name: "Checks by objects" })).toBeTruthy();
    expect(texts("figcaption")).toEqual(["Objects 400Grid 160Naive 1,600"]);
    // jsdom's PointerEvent has no coordinates.
    fireEvent(reader, new MouseEvent("pointermove", { bubbles: true, clientX: 230 }));
    expect(texts("figcaption")).toEqual(["Objects 200Grid 80Naive 400"]);
    fireEvent.keyDown(reader, { key: "ArrowRight" });
    fireEvent.keyDown(reader, { key: "ArrowRight" });
    expect(texts("figcaption")).toEqual(["Objects 400Grid 160Naive 1,600"]);
    expect(reader.getAttribute("aria-valuetext")).toBe("400, Grid 160, Naive 1,600");
    fireEvent.keyDown(reader, { key: "Home" });
    expect(texts("figcaption")).toEqual(["Objects 100Grid 40Naive 100"]);
    fireEvent.blur(reader);
    expect(texts("figcaption")).toEqual(["Objects 400Grid 160Naive 1,600"]);
  });

  test("drops labels that would overlap but keeps the largest size", () => {
    const points = [1, 2, 4, 8, 1_000].map((x) => ({ x, y: 50 }));
    const { texts } = lines({
      series: [
        { id: "a", label: "A", points },
        { id: "b", label: "B", points },
      ],
    });

    expect(texts(".charts-plain__sizes span")).toEqual(["8", "1,000"]);
    expect(texts(".charts-plain__ends span")).toEqual(["50"]);
  });

  test("keeps a series in the legend at sizes it has no value for", () => {
    const { texts } = lines({
      series: [series[0]!, { ...series[1]!, points: series[1]!.points.slice(0, 2) }],
    });

    expect(texts("figcaption")).toEqual(["Objects 400Grid 160Naive no value"]);
  });

  test("draws nothing without series", () => {
    expect(lines({ series: [] }).coordinates).toEqual([]);
  });

  test.each([-1, Number.NaN, Number.POSITIVE_INFINITY])("refuses to draw %s", (y) => {
    const draw = () =>
      renderToStaticMarkup(
        <ChartLines
          ariaLabel="Wrong"
          series={[{ id: "a", label: "A", points: [{ x: 1, y }] }]}
          xLabel="Size"
        />,
      );
    expect(draw).toThrow(RangeError);
  });
});

describe("ChartBars", () => {
  const share = (label: string) =>
    (
      screen.getByText(label).closest("li")!.querySelector(".charts-plain-bars__bar") as HTMLElement
    ).style.getPropertyValue("--charts-share");

  test("scales bars to the largest value and prints each value", () => {
    render(
      <ChartBars
        ariaLabel="Uploads"
        bars={[
          { id: "a", label: "Every frame", value: 1_500 },
          { id: "b", label: "Once", value: 375 },
          { id: "c", label: "Never", value: 0 },
        ]}
      />,
    );

    expect([share("Every frame"), share("Once"), share("Never")]).toEqual(["1", "0.25", "0"]);
    expect(screen.getByRole("list", { name: "Uploads" }).textContent).toContain("1,500");
  });

  test("prints small values with three digits and larger ones with two decimals", () => {
    const { container } = render(
      <ChartBars
        ariaLabel="Seconds"
        bars={[0.001, 0.012345, 0.125, 1, 1_234.567].map((value) => ({
          id: String(value),
          label: "Run",
          value,
        }))}
      />,
    );

    const printed = [...container.querySelectorAll(".charts-plain-bars__value")];
    expect(printed.map((element) => element.textContent)).toEqual([
      "0.001",
      "0.0123",
      "0.125",
      "1",
      "1,234.57",
    ]);
  });

  test("keeps compared charts on one scale and rejects a value beyond it", () => {
    render(<ChartBars ariaLabel="A" bars={[{ id: "a", label: "A", value: 5 }]} maximum={20} />);
    expect(share("A")).toBe("0.25");

    expect(() =>
      renderToStaticMarkup(
        <ChartBars ariaLabel="B" bars={[{ id: "b", label: "B", value: 30 }]} maximum={20} />,
      ),
    ).toThrow(RangeError);
  });
});

test("the plain entry point imports only React", () => {
  const source = readFileSync(resolve("src/plain.tsx"), "utf8");
  const imports = [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);

  expect([...new Set(imports)]).toEqual(["react"]);
  expect(source.startsWith('"use client";')).toBe(true);
});
