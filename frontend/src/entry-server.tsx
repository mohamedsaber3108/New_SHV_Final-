// Build-time pre-render entry (Vite SSR). Used only by scripts/prerender.mjs, never shipped to browsers.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { QueryClient } from "@tanstack/react-query";
import SEO from "./components/SEO";
import { AppBody, AppProviders, pagesReady } from "./App";

export interface HelmetServerState {
  title: { toString(): string };
  priority?: { toString(): string };
  meta: { toString(): string };
  link: { toString(): string };
}

const tags = (h?: HelmetServerState) => (h ? [h.title, h.priority, h.meta, h.link].map((x) => x?.toString() ?? "").join("") : "");

const HAS_TITLE = /<title[^>]*>[^<]+<\/title>/;

/** Render `ui` inside the same providers as the browser, and return the HTML and the helmet <head> tags. */
const renderTree = (url: string, ui: React.ReactNode) => {
  const helmetContext: { helmet?: HelmetServerState } = {};
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const html = renderToString(
    <AppProviders helmetContext={helmetContext} client={client}>
      <StaticRouter location={url}>{ui}</StaticRouter>
    </AppProviders>,
  );
  return { html, head: tags(helmetContext.helmet) };
};

/** Render one route to HTML (English) plus its <head> tags. No network requests are made. */
export const render = async (url: string) => {
  await pagesReady();
  const page = renderTree(url, <AppBody />);
  if (HAS_TITLE.test(page.head)) return page;
  // Pages that wait for API data (portfolio, insights, events) render an empty shell first and set their
  // <head> only when data arrives. Give them their own title and description from the i18n copy.
  const seo = renderTree(url, <SEO page={url.slice(1)} path={url} />);
  return { html: page.html, head: seo.head };
};
