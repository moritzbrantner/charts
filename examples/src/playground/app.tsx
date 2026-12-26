import { useMemo, useState } from "react";

import { ChartPanel, ChartRangeSelector, createChartDensityIndex } from "@moritzbrantner/charts";

import { chartPageInfo } from "./chart-page-info";
import { ChartPlayground } from "./chart-playground";
import { chartPageLinks, playgroundChartTitles } from "./controls";
import {
  createExampleDataSets,
  createGapPoints,
  createLongTelemetryPoints,
  formatHour,
} from "./data";
import { DeferredExampleMount } from "./deferred-example-mount";
import { DenseTrendExample } from "./dense-trend";
import { CodeBlock, ExampleCode } from "./example-code";
import { getChartPageType, getExamplePage } from "./example-routing";
import {
  AnalyticsExamples,
  BackendExample,
  ChartVariantExamples,
  ComposedChartExamples,
  DistributionExamples,
  GapBehaviorExample,
  SparklineExample,
  ValueModeExamples,
} from "./example-sections";
import { LineChartExample } from "./line-chart-example";
import { ranges } from "./model";
import { apiReferenceHref, SiteHeader, sourceHref } from "./site-header";

import type { ExampleCodeId } from "./example-code";
import type { ExampleDataSetId, ExamplePage, PlaygroundChartType } from "./model";
import type { ChartValueMode } from "@moritzbrantner/charts";
import type { ReactNode } from "react";

const textLinkClassName = "font-medium text-primary underline underline-offset-4";

const installCommand = `bun add --trust @moritzbrantner/charts@git+${sourceHref}.git#${__CHARTS_COMMIT__} react react-dom recharts`;

export function App() {
  const page = getExamplePage();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page={page} />
      <main className="mx-auto grid w-full max-w-7xl gap-6 px-5 py-6 sm:px-6 lg:px-8">
        {page === "examples" ? <Gallery /> : <PlaygroundPage page={page} />}
      </main>
    </div>
  );
}

function PageIntro({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="max-w-3xl" data-testid="examples-hero">
      <h1 className="text-2xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">
        {title}
      </h1>
      <div className="mt-2 grid gap-2 text-base leading-7 text-muted-foreground">{children}</div>
    </section>
  );
}

function useViewport() {
  const [rangeId, setRangeId] = useState(ranges[0].id);
  const [domain, setDomain] = useState<[number, number]>(ranges[0].domain);
  const range = ranges.find((candidate) => candidate.id === rangeId) ?? ranges[0];
  const activeRange = useMemo(() => ({ ...range, domain }), [domain, range]);
  const selectRange = (nextRangeId: string) => {
    const nextRange = ranges.find((candidate) => candidate.id === nextRangeId);

    if (nextRange) {
      setRangeId(nextRange.id);
      setDomain(nextRange.domain);
    }
  };

  return { activeRange, rangeId, selectRange, setDomain };
}

function PlaygroundPage({ page }: { page: Exclude<ExamplePage, "examples"> }) {
  const chartType = getChartPageType(page);
  const datasets = useMemo(() => createExampleDataSets(), []);
  const [datasetId, setDatasetId] = useState<ExampleDataSetId>("telemetry");
  const dataset = datasets.find((candidate) => candidate.id === datasetId) ?? datasets[0];
  const [valueMode, setValueMode] = useState<ChartValueMode>("average");
  const { activeRange, rangeId, selectRange, setDomain } = useViewport();
  const index = useMemo(
    () => createChartDensityIndex(dataset.points, { backend: "auto" }),
    [dataset.points],
  );
  const bounds = index.getSeriesBounds();

  return (
    <>
      <PageIntro title={chartType ? playgroundChartTitles[chartType] : "Playground"}>
        <p>
          {chartType
            ? chartPageInfo[chartType].use
            : "Pick a chart and a data set, then change how it looks. All data here is made up."}
        </p>
      </PageIntro>
      <ChartPlayground
        activeRange={activeRange}
        datasets={datasets}
        fixedChartType={chartType}
        fullDomain={bounds ? [bounds.minX, bounds.maxX] : activeRange.domain}
        index={index}
        onDataSetChange={(nextDatasetId) => {
          setDatasetId(nextDatasetId);
          selectRange(ranges[0].id);
        }}
        onDomainChange={setDomain}
        onRangeChange={selectRange}
        onValueModeChange={setValueMode}
        rangeId={rangeId}
        selectedDataset={dataset}
        valueMode={valueMode}
      />
      {chartType ? (
        <ExampleCode
          id={chartPageInfo[chartType].code}
          title={playgroundChartTitles[chartType].toLowerCase()}
        />
      ) : null}
    </>
  );
}

function Gallery() {
  const points = useMemo(() => createLongTelemetryPoints(), []);
  const gapPoints = useMemo(() => createGapPoints(), []);
  const [valueMode, setValueMode] = useState<ChartValueMode>("average");
  const { activeRange, rangeId, selectRange, setDomain } = useViewport();
  const index = useMemo(() => createChartDensityIndex(points, { backend: "auto" }), [points]);
  const fullDomain = ranges[2].domain;

  return (
    <>
      <PageIntro title="@moritzbrantner/charts">
        <p>
          React charts for very long series of numbers, such as logs, sensor readings and benchmark
          results. A chart groups the readings in view into bins and keeps the count, average,
          lowest and highest value of each bin. Zoom in and the bins get finer.
        </p>
        <p>
          <a className={textLinkClassName} href="#install">
            Install
          </a>
          {" · "}
          <a className={textLinkClassName} href="#chart-types">
            Chart types
          </a>
          {" · "}
          <a className={textLinkClassName} href={apiReferenceHref}>
            API reference
          </a>
        </p>
      </PageIntro>

      <section
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]"
        data-testid="dense-trend-example"
      >
        <DenseTrendExample
          activeRange={activeRange}
          fullDomain={fullDomain}
          index={index}
          onDomainChange={setDomain}
          valueMode={valueMode}
          onValueModeChange={setValueMode}
        />
        <ChartPanel
          title="Time range"
          description="Applies to every chart below that shows this series."
        >
          <ChartRangeSelector
            ranges={ranges}
            value={rangeId}
            formatDomain={(domain) => `${formatHour(domain[0])} to ${formatHour(domain[1])}`}
            onValueChange={selectRange}
          />
        </ChartPanel>
      </section>

      <ChartTypeList />

      <GalleryExample code="value-modes" codeTitle="value modes">
        <DeferredExampleMount testId="value-mode-examples" title="Values per bin">
          <ValueModeExamples
            activeRange={activeRange}
            index={index}
            valueMode={valueMode}
            onValueModeChange={setValueMode}
          />
        </DeferredExampleMount>
      </GalleryExample>

      <GalleryExample code="trend" codeTitle="chart with an overview strip">
        <DeferredExampleMount testId="chart-variant-examples" title="Chart variants">
          <ChartVariantExamples
            activeRange={activeRange}
            fullDomain={fullDomain}
            index={index}
            onDomainChange={setDomain}
          />
        </DeferredExampleMount>
      </GalleryExample>

      <GalleryExample code="legend" codeTitle="legend that shows and hides series">
        <DeferredExampleMount testId="composed-chart-examples" title="Charts with a legend">
          <ComposedChartExamples activeRange={activeRange} index={index} />
        </DeferredExampleMount>
      </GalleryExample>

      <GalleryExample code="distribution" codeTitle="distribution charts">
        <DeferredExampleMount testId="distribution-examples" title="Distribution charts">
          <DistributionExamples activeRange={activeRange} index={index} />
        </DeferredExampleMount>
      </GalleryExample>

      <GalleryExample code="rolling" codeTitle="rolling average and limits">
        <DeferredExampleMount testId="analytics-examples" title="Averages, limits and outliers">
          <AnalyticsExamples activeRange={activeRange} index={index} />
        </DeferredExampleMount>
      </GalleryExample>

      <GalleryExample code="gaps" codeTitle="missing readings">
        <DeferredExampleMount testId="gap-behavior-example" title="Gap behavior">
          <GapBehaviorExample points={gapPoints} />
        </DeferredExampleMount>
      </GalleryExample>

      <GalleryExample code="plain" codeTitle="small line chart">
        <LineChartExample />
      </GalleryExample>

      <GalleryExample code="progressive" codeTitle="WebAssembly backend">
        <DeferredExampleMount
          testId="linked-and-progressive-examples"
          title="Linked sparkline and WebAssembly"
        >
          <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <SparklineExample activeRange={activeRange} index={index} valueMode={valueMode} />
            <BackendExample points={points} />
          </section>
        </DeferredExampleMount>
      </GalleryExample>

      <InstallSection />
    </>
  );
}

function GalleryExample({
  children,
  code,
  codeTitle,
}: {
  children: ReactNode;
  code: ExampleCodeId;
  codeTitle: string;
}) {
  return (
    <div className="grid gap-2">
      {children}
      <ExampleCode id={code} title={codeTitle} />
    </div>
  );
}

function ChartTypeList() {
  return (
    <section id="chart-types" className="grid scroll-mt-4 gap-3" data-testid="chart-type-list">
      <h2 className="text-xl font-semibold tracking-tight">Chart types</h2>
      <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {chartPageLinks.map((link) => {
          const chartType = link.id.slice("chart-".length) as PlaygroundChartType;

          return (
            <li key={link.id} className="border-b border-border/70">
              <a
                href={`./${link.path}`}
                className="group block h-full py-3 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="font-medium text-primary underline-offset-4 group-hover:underline">
                  {link.label}
                </span>
                <span className="block text-sm leading-6 text-muted-foreground">
                  {chartPageInfo[chartType].use}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function InstallSection() {
  return (
    <section id="install" className="grid max-w-3xl scroll-mt-4 gap-3">
      <h2 className="text-xl font-semibold tracking-tight">Install</h2>
      <p className="leading-7 text-muted-foreground">
        The package on npm gets no more updates. Install a fixed commit from GitHub instead. This
        command names the commit that built this page:
      </p>
      <CodeBlock code={installCommand} label="Install command" />
      <p className="leading-7 text-muted-foreground">
        <code>--trust</code> lets Bun run the package&apos;s build step. Import{" "}
        <code>@moritzbrantner/charts/styles.css</code> once in your app. The{" "}
        <a className={textLinkClassName} href={apiReferenceHref}>
          API reference
        </a>{" "}
        starts with a guide, and the{" "}
        <a className={textLinkClassName} href={sourceHref}>
          source is on GitHub
        </a>
        .
      </p>
    </section>
  );
}
