import { NativeSelect } from "@moritzbrantner/ui";
import { useEffect, useRef, useState } from "react";

import { chartPageLinks } from "./controls";
import { applyTheme, readThemeChoice, saveThemeChoice, themeChoices } from "./theme";

import type { ExamplePage } from "./model";
import type { ThemeChoice } from "./theme";

export const apiReferenceHref = "./api/";
export const sourceHref = "https://github.com/moritzbrantner/charts";

const linkClassName =
  "inline-flex h-10 shrink-0 items-center rounded-md px-2 text-sm font-medium transition-colors sm:px-3";

function navLinkClassName(active: boolean) {
  return `${linkClassName} ${
    active
      ? "bg-primary text-primary-foreground"
      : "text-foreground hover:bg-accent hover:text-accent-foreground"
  }`;
}

export function SiteHeader({ page }: { page: ExamplePage }) {
  const links = [
    { active: page === "examples", href: "./", label: "Gallery" },
    { active: page === "compose", href: "./compose.html", label: "Playground" },
    { active: false, href: apiReferenceHref, label: "API reference" },
    { active: false, href: sourceHref, label: "GitHub" },
  ];

  return (
    <header className="border-b border-border/70 bg-background/95">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-6 lg:px-8">
        <a href="./" className="flex min-h-10 items-center text-sm font-semibold tracking-tight">
          @moritzbrantner/charts
        </a>
        <div className="ml-auto md:order-3 md:ml-0">
          <ThemeSelect />
        </div>
        <nav
          aria-label="Site"
          className="-mx-2 flex w-full flex-wrap gap-1 md:order-2 md:mx-0 md:ml-auto md:w-auto"
        >
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              aria-current={link.active ? "page" : undefined}
              className={navLinkClassName(link.active)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
      {page === "examples" ? null : <ChartTypeNav page={page} />}
    </header>
  );
}

function ThemeSelect() {
  const [choice, setChoice] = useState<ThemeChoice>(readThemeChoice);

  useEffect(() => applyTheme(choice), [choice]);

  return (
    <NativeSelect
      aria-label="Colour scheme"
      className="h-10"
      value={choice}
      onChange={(event) => {
        const next = themeChoices.find((theme) => theme.id === event.currentTarget.value);

        if (next) {
          saveThemeChoice(next.id);
          setChoice(next.id);
        }
      }}
    >
      {themeChoices.map((theme) => (
        <option key={theme.id} value={theme.id}>
          {theme.label}
        </option>
      ))}
    </NativeSelect>
  );
}

function ChartTypeNav({ page }: { page: ExamplePage }) {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>("[aria-current]");

    if (nav && current) {
      nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
    }
  }, []);

  return (
    <nav
      ref={navRef}
      aria-label="Chart types"
      className="relative mx-auto flex w-full max-w-7xl gap-1 overflow-x-auto px-5 pb-3 sm:px-6 lg:flex-wrap lg:px-8"
    >
      {chartPageLinks.map((link) => (
        <a
          key={link.id}
          href={`./${link.path}`}
          aria-current={page === link.id ? "page" : undefined}
          className={navLinkClassName(page === link.id)}
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}
