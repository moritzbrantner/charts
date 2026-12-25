import { Button, copyText } from "@moritzbrantner/ui";
import { useState } from "react";

import { ChartDensityTable } from "@moritzbrantner/charts";

import { formatCompact, formatHour } from "./data";

import type { ChartDensitySample } from "@moritzbrantner/charts";
import type { ReactNode } from "react";

/** The snippets are real modules, so the type check covers the code that visitors copy. */
const snippets = import.meta.glob<string>("../snippets/*.tsx", {
  eager: true,
  import: "default",
  query: "?raw",
});

export type ExampleCodeId =
  | "business"
  | "distribution"
  | "gaps"
  | "hierarchy"
  | "legend"
  | "plain"
  | "progressive"
  | "rolling"
  | "scatter"
  | "trend"
  | "value-modes";

const summaryClassName =
  "flex min-h-10 w-fit cursor-pointer items-center text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** A disclosure that renders its content only while open. */
function Disclosure({ children, summary }: { children: () => ReactNode; summary: string }) {
  const [open, setOpen] = useState(false);

  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className={summaryClassName}>{summary}</summary>
      {open ? children() : null}
    </details>
  );
}

export function CodeBlock({ code, label }: { code: string; label: string }) {
  const [message, setMessage] = useState("Copy");

  return (
    <div className="flex flex-col-reverse rounded-md border border-border bg-muted/40 sm:flex-row sm:items-start">
      <pre
        aria-label={label}
        className="max-h-96 min-w-0 flex-1 overflow-auto p-4 text-xs leading-5 focus-visible:outline-2 focus-visible:outline-ring"
        role="region"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users must be able to scroll it
        tabIndex={0}
      >
        <code>{code.trim()}</code>
      </pre>
      <Button
        type="button"
        variant="outline"
        className="m-2 h-10 self-end sm:self-start"
        aria-live="polite"
        onClick={() => {
          copyText(code.trim()).then(
            () => setMessage("Copied"),
            () => setMessage("Copy failed"),
          );
        }}
      >
        {message}
      </Button>
    </div>
  );
}

export function ExampleCode({ id, title }: { id: ExampleCodeId; title: string }) {
  return (
    <Disclosure summary={`Code: ${title}`}>
      {() => <CodeBlock code={snippets[`../snippets/${id}.tsx`]} label={`Code: ${title}`} />}
    </Disclosure>
  );
}

export function SampleTable<TProperties>({
  samples,
}: {
  samples: Array<ChartDensitySample<TProperties>>;
}) {
  return (
    <Disclosure summary="Show the values as a table">
      {() => (
        <div
          aria-label="Chart values"
          className="max-h-80 overflow-auto rounded-md border border-border focus-visible:outline-2 focus-visible:outline-ring"
          role="region"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users must be able to scroll it
          tabIndex={0}
        >
          <ChartDensityTable
            caption={<span className="sr-only">Readings per bin in the current view</span>}
            className="w-full text-right text-xs tabular-nums [&_td]:px-3 [&_td]:py-1.5 [&_th]:px-3 [&_th]:py-1.5 [&_tr]:border-b [&_tr]:border-border [&_th:first-child]:text-left"
            formatNumber={formatCompact}
            formatX={(sample) => formatHour(sample.x0)}
            samples={samples}
          />
        </div>
      )}
    </Disclosure>
  );
}
