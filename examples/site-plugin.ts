import { cpSync, existsSync } from "node:fs";
import path from "node:path";

import type { Plugin } from "vite";

const siteUrl = "https://moritzbrantner.github.io/charts/";

/** Applies the saved colour scheme before the first paint. The API reference uses the same key. */
const themeScript = `(function () {
  var saved = null;
  try { saved = localStorage.getItem("tsd-theme"); } catch (error) {}
  var dark = saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
})();`;

/** Adds the head tags every example page shares and publishes the WASM kernel next to the bundle. */
export function examplesSite(rootDir: string): Plugin {
  let outDir = "";

  return {
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    name: "charts-examples-site",
    transformIndexHtml(html, context) {
      const title = /<title>([^<]*)<\/title>/.exec(html)?.[1].trim() ?? "";
      const description = /name="description"\s+content="([^"]*)"/.exec(html)?.[1] ?? "";
      const page = path.basename(context.path);
      const url = page === "index.html" ? siteUrl : `${siteUrl}${page}`;
      const meta = (attribute: "name" | "property", key: string, content: string) => ({
        attrs: { [attribute]: key, content },
        injectTo: "head" as const,
        tag: "meta",
      });

      return [
        { children: themeScript, injectTo: "head-prepend", tag: "script" },
        { attrs: { href: url, rel: "canonical" }, injectTo: "head", tag: "link" },
        meta("name", "color-scheme", "light dark"),
        meta("property", "og:type", "website"),
        meta("property", "og:title", title),
        meta("property", "og:description", description),
        meta("property", "og:url", url),
        meta("property", "og:image", `${siteUrl}social-card.png`),
        meta("property", "og:image:alt", "A dense line chart with its overview strip"),
        meta("name", "twitter:card", "summary_large_image"),
        {
          children: "<p>The live charts on this page need JavaScript.</p>",
          injectTo: "body",
          tag: "noscript",
        },
      ];
    },
    writeBundle() {
      const kernel = path.resolve(rootDir, "src/wasm/generated");

      if (!existsSync(kernel)) {
        return;
      }

      // The bundled kernel loader looks for the generated files in `wasm/` beside its own chunk.
      for (const file of ["charts_density_wasm.js", "charts_density_wasm_bg.wasm"]) {
        cpSync(path.join(kernel, file), path.join(outDir, "assets/wasm", file));
      }
    },
  };
}
