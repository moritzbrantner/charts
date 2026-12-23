"use client";

// Small result charts for a handful of values per series. This entry point needs only React:
// no Recharts, no Tailwind, no density index. Import `@moritzbrantner/charts/plain.css` once.
import { useState } from "react";

import type { CSSProperties, JSX, KeyboardEvent, PointerEvent, ReactNode } from "react";

export type ChartLinePoint = { x: number; y: number };

export type ChartLineSeries = {
  /** Any CSS color. Defaults to the palette slot of the series' position. */
  color?: string;
  id: string;
  label: string;
  points: readonly ChartLinePoint[];
};

export type ChartLinesProps = {
  /** Says what the chart shows and where all values can be read, such as a table below. */
  ariaLabel: string;
  className?: string;
  /** Format of values in the legend. */
  formatValue?: (value: number) => string;
  formatX?: (value: number) => string;
  /** Height of the plot in pixels, without the labels below it. */
  height?: number;
  series: readonly ChartLineSeries[];
  /** What grows from left to right. */
  xLabel: string;
  /** `linear` starts at zero. `even` gives every x the same distance, for sizes that double. */
  xScale?: "even" | "linear";
  /** What the values count. */
  yLabel?: string;
  /** `log` steps by powers of ten and draws values below its lowest step on the baseline. */
  yScale?: "linear" | "log";
};

export type ChartBar = {
  /** Any CSS color. Defaults to the first palette slot. */
  color?: string;
  id: string;
  label: ReactNode;
  value: number;
};

export type ChartBarsProps = {
  ariaLabel: string;
  bars: readonly ChartBar[];
  className?: string;
  formatValue?: (value: number) => string;
  /** The value of a full-width bar. Pass the same one to charts that are compared. */
  maximum?: number;
};

const PALETTE_SIZE = 4;
/** End labels closer than this would overlap. */
const LABEL_HEIGHT = 16;
/** How far the pointer area reaches past the plot on each side, as in plain.css. */
const READER_MARGIN = 8;
/** Smallest share of the width between two x labels, on a wide chart and on a phone. */
const X_LABEL_GAP = { narrow: 0.2, wide: 0.08 };

const fullNumber = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
/** For values below one, where two decimals would lose the value: 0.00123. */
const smallNumber = new Intl.NumberFormat("en", { maximumSignificantDigits: 3 });
const compactNumber = new Intl.NumberFormat("en", {
  maximumFractionDigits: 1,
  notation: "compact",
});
const formatFull = (value: number) => (value < 1 ? smallNumber : fullNumber).format(value);
const formatCompact = (value: number) => (value < 1 ? smallNumber : compactNumber).format(value);

/**
 * Lines over a few growing sizes. The legend also reads out every value at one size: the
 * largest, or the one under the pointer or chosen with the arrow keys.
 */
export function ChartLines({
  ariaLabel,
  className,
  formatValue = formatFull,
  formatX = formatFull,
  height = 220,
  series,
  xLabel,
  xScale = "linear",
  yLabel,
  yScale = "linear",
}: ChartLinesProps): JSX.Element {
  const [chosen, setChosen] = useState<number>();
  const drawn = series.map((entry, index) => ({
    ...entry,
    color: entry.color ?? `var(--charts-series-${(index % PALETTE_SIZE) + 1})`,
    points: [...entry.points].sort((left, right) => left.x - right.x),
  }));
  const points = drawn.flatMap((entry) => entry.points);
  assertDrawable(points.flatMap(({ x, y }) => [x, y]));

  const sizes = [...new Set(points.map(({ x }) => x))].sort((left, right) => left - right);
  const largestSize = sizes.at(-1) ?? 0;
  // Data can change under a chosen size.
  const active = chosen !== undefined && sizes.includes(chosen) ? chosen : undefined;
  const read = active ?? largestSize;
  const across = (x: number) => {
    if (xScale === "even") return sizes.length > 1 ? sizes.indexOf(x) / (sizes.length - 1) : 0.5;
    return largestSize > 0 ? x / largestSize : 0;
  };
  const { share, ticks } = createValueScale(
    points.map(({ y }) => y),
    yScale,
  );
  const top = (value: number) => (1 - share(value)) * height;
  const formatTick = (value: number) =>
    (ticks.at(-1) ?? 0) >= 10_000 ? formatCompact(value) : formatFull(value);

  const wideLabels = thinLabels(sizes, across, X_LABEL_GAP.wide);
  const narrowLabels = new Set(thinLabels(wideLabels, across, X_LABEL_GAP.narrow));
  const endLabels = separateLabels(
    drawn.flatMap(({ id, points: own }) => {
      const last = own.at(-1);
      return last ? [{ id, top: top(last.y), value: last.y }] : [];
    }),
  );

  const readings = drawn.map(({ color, id, label, points: own }) => {
    const point = own.find(({ x }) => x === read);
    return { color, id, label, value: point ? formatValue(point.y) : "no value" };
  });

  const nearest = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const position =
      (event.clientX - box.left - READER_MARGIN) / Math.max(1, box.width - 2 * READER_MARGIN);
    return sizes.reduce<number | undefined>(
      (best, size) =>
        best === undefined || Math.abs(across(size) - position) < Math.abs(across(best) - position)
          ? size
          : best,
      undefined,
    );
  };
  const step = (event: KeyboardEvent<HTMLElement>) => {
    const place = sizes.indexOf(read);
    const next = {
      ArrowLeft: Math.max(0, place - 1),
      ArrowRight: Math.min(sizes.length - 1, place + 1),
      End: sizes.length - 1,
      Home: 0,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setChosen(sizes[next]);
  };

  return (
    <figure className={join("charts-plain", className)}>
      <figcaption className="charts-plain__values">
        {sizes.length > 0 ? (
          <span>
            {xLabel} {formatX(read)}
          </span>
        ) : null}
        {readings.map(({ color, id, label, value }) => (
          <span key={id}>
            <Key color={color} />
            {label} <strong>{value}</strong>
          </span>
        ))}
      </figcaption>
      {yLabel ? (
        <p className="charts-plain__unit">{yScale === "log" ? `${yLabel}, log scale` : yLabel}</p>
      ) : null}
      <div className="charts-plain__frame" style={{ gridTemplateRows: `${height}px auto auto` }}>
        <div aria-hidden="true" className="charts-plain__scale">
          {ticks.map((tick) => (
            <span key={tick} style={{ top: top(tick) }}>
              {formatTick(tick)}
            </span>
          ))}
        </div>
        <div className="charts-plain__plot">
          {ticks.map((tick) => (
            <span key={tick} className="charts-plain__grid" style={{ top: top(tick) }} />
          ))}
          {active === undefined ? null : (
            <span className="charts-plain__cursor" style={{ left: percent(across(active)) }} />
          )}
          <svg
            aria-label={ariaLabel}
            preserveAspectRatio="none"
            role="img"
            viewBox={`0 0 100 ${height}`}
          >
            {drawn.map(({ color, id, points: own }) => (
              <polyline
                key={id}
                fill="none"
                points={own
                  .map(({ x, y }) => `${round(across(x) * 100)},${round(top(y))}`)
                  .join(" ")}
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {drawn.flatMap(({ color, id, points: own }) =>
            own.map(({ x, y }) => (
              <span
                key={`${id}-${x}`}
                className="charts-plain__point"
                style={{ background: color, left: percent(across(x)), top: top(y) }}
              />
            )),
          )}
          {sizes.length > 0 ? (
            <div
              aria-label={xLabel}
              aria-valuemax={sizes.length - 1}
              aria-valuemin={0}
              aria-valuenow={sizes.indexOf(read)}
              aria-valuetext={[
                formatX(read),
                ...readings.map(({ label, value }) => `${label} ${value}`),
              ].join(", ")}
              className="charts-plain__reader"
              onBlur={() => setChosen(undefined)}
              onFocus={() => setChosen((current) => current ?? largestSize)}
              onKeyDown={step}
              onPointerDown={(event) => setChosen(nearest(event))}
              onPointerLeave={(event) => {
                // A tap ends with a leave as well, and its reading should stay.
                if (event.pointerType !== "touch") setChosen(undefined);
              }}
              onPointerMove={(event) => setChosen(nearest(event))}
              role="slider"
              tabIndex={0}
            />
          ) : null}
        </div>
        <div aria-hidden="true" className="charts-plain__ends">
          {endLabels.map(({ id, top: position, value }) => (
            <span key={id} style={{ top: position }}>
              {formatTick(value)}
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="charts-plain__sizes">
          {wideLabels.map((size) => (
            <span
              key={size}
              className={narrowLabels.has(size) ? undefined : "charts-plain__size--wide"}
              style={{ left: percent(across(size)) }}
            >
              {formatX(size)}
            </span>
          ))}
        </div>
        <p aria-hidden="true" className="charts-plain__size-label">
          {xLabel}
        </p>
      </div>
    </figure>
  );
}

/** Horizontal bars from zero with their value at the end. */
export function ChartBars({
  ariaLabel,
  bars,
  className,
  formatValue = formatFull,
  maximum,
}: ChartBarsProps): JSX.Element {
  const values = bars.map(({ value }) => value);
  assertDrawable(values);
  const largest = maximum ?? Math.max(0, ...values);
  if (values.some((value) => value > largest)) {
    throw new RangeError("ChartBars got a value above its maximum.");
  }

  return (
    <ul aria-label={ariaLabel} className={join("charts-plain-bars", className)}>
      {bars.map(({ color, id, label, value }) => (
        <li key={id}>
          <span>{label}</span>
          <span className="charts-plain-bars__track">
            <span
              aria-hidden="true"
              className="charts-plain-bars__bar"
              style={
                {
                  "--charts-share": largest > 0 ? value / largest : 0,
                  background: color ?? "var(--charts-series-1)",
                  minWidth: value > 0 ? 2 : 0,
                } as CSSProperties
              }
            />
            <span className="charts-plain-bars__value">{formatValue(value)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Key({ color }: { color: string }) {
  return <span aria-hidden="true" className="charts-plain__key" style={{ background: color }} />;
}

/** Both charts start at zero, so a negative or missing value has no honest place in them. */
function assertDrawable(values: readonly number[]) {
  const wrong = values.find((value) => !Number.isFinite(value) || value < 0);
  if (wrong !== undefined) {
    throw new RangeError(`Plain charts draw finite values from zero up, not ${wrong}.`);
  }
}

function createValueScale(values: readonly number[], kind: "linear" | "log") {
  const positive = values.filter((value) => value > 0);
  const largest = Math.max(0, ...values);

  if (kind === "log" && positive.length > 0) {
    const low = Math.floor(Math.log10(Math.min(...positive)));
    const decades = Math.max(1, Math.ceil(Math.log10(largest)) - low);
    const stride = Math.ceil(decades / 4);
    const steps = Math.ceil(decades / stride);
    return {
      share: (value: number) =>
        value > 0 ? Math.max(0, (Math.log10(value) - low) / (steps * stride)) : 0,
      ticks: Array.from({ length: steps + 1 }, (_, index) => 10 ** (low + index * stride)),
    };
  }

  const step = roundStep((largest || 1) / 4);
  const steps = Math.max(1, Math.ceil(largest / step - 1e-9));
  return {
    share: (value: number) => value / (steps * step),
    ticks: Array.from({ length: steps + 1 }, (_, index) => index * step),
  };
}

/** The smallest 1, 2, 2.5 or 5 times a power of ten that is at least the value. */
function roundStep(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  const factor = [1, 2, 2.5, 5].find((candidate) => candidate * power >= value * (1 - 1e-9)) ?? 10;
  return factor * power;
}

/** Keeps the largest size and drops smaller ones that come too close to a kept one. */
function thinLabels(sizes: readonly number[], across: (x: number) => number, gap: number) {
  const kept: number[] = [];
  for (const size of [...sizes].reverse()) {
    const previous = kept.at(-1);
    if (previous === undefined || across(previous) - across(size) >= gap) kept.push(size);
  }
  return kept.reverse();
}

/** Drops end labels that would overlap; the legend still has their values. */
function separateLabels<Label extends { top: number }>(labels: readonly Label[]) {
  const kept: Label[] = [];
  for (const label of labels) {
    if (kept.every((other) => Math.abs(other.top - label.top) >= LABEL_HEIGHT)) kept.push(label);
  }
  return kept;
}

function percent(share: number) {
  return `${round(share * 100)}%`;
}

/** A thousandth of a unit is invisible and keeps prerendered pages small. */
function round(value: number) {
  return Math.round(value * 1_000) / 1_000;
}

function join(...names: Array<string | undefined>) {
  return names.filter(Boolean).join(" ");
}
