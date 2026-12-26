import { JSX, PageEvent } from "typedoc";

const siteUrl = "https://moritzbrantner.github.io/charts/";

function describe({ model, project }) {
  return model === project
    ? "Guide and API reference for @moritzbrantner/charts, React charts for very long series of numbers."
    : `API reference for ${model.name} in @moritzbrantner/charts, React charts for very long series.`;
}

/** Adds a description and preview tags to every API reference page. */
export function load(app) {
  // TypeDoc describes every page as "Documentation for <project>" and has no option for it.
  app.renderer.on(PageEvent.END, (page) => {
    page.contents = page.contents?.replace(
      /<meta name="description" content="[^"]*"\/>/,
      () => `<meta name="description" content="${describe(page)}"/>`,
    );
  });

  app.renderer.hooks.on("head.end", (context) => {
    const { model, project, url } = context.page;
    const title = model === project ? project.name : `${model.name} | @moritzbrantner/charts`;
    const description = describe(context.page);
    const meta = (attributes) => JSX.createElement("meta", attributes);

    return JSX.createElement(
      JSX.Fragment,
      null,
      meta({ property: "og:type", content: "website" }),
      meta({ property: "og:title", content: title }),
      meta({ property: "og:description", content: description }),
      meta({ property: "og:url", content: `${siteUrl}api/${url}` }),
      meta({ property: "og:image", content: `${siteUrl}social-card.png` }),
      meta({ name: "twitter:card", content: "summary_large_image" }),
    );
  });
}
