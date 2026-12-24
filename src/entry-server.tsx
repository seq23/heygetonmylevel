// Build-time only: renders public routes to static HTML so crawlers and no-JS
// readers see real text. Used by the prerender plugin in vite.config.ts.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import type { ReactNode } from "react";
import App from "./App";
import { gradeBands } from "./data/curriculum";

// Public, indexable pages only. /select-level and /assessment need a session and
// send a fresh visitor back to "/reading-practice", so they are not prerendered or listed.
export const PRERENDER_ROUTES = [
  "/",
  "/reading-practice",
  "/levels/reading",
  "/levels/writing",
  "/levels/math",
  "/es",
  "/es/lectura",
  "/es/escritura",
  "/es/matematicas",
  "/es/privacidad",
  "/curriculum",
  ...gradeBands.map((gb) => `/curriculum/${gb.slug}`),
  "/about",
  "/install",
  "/privacy",
  "/terms",
];

// Prerendered so the address answers, but noindex: not in the route list or the sitemap.
export const NOINDEX_ROUTES = ["/levels/code", "/levels/group", "/es/codigo", "/es/grupo"];

export function render(url: string) {
  const helmetContext: { helmet?: HelmetServerState } = {};
  const Router = ({ children }: { children: ReactNode }) => <StaticRouter location={url}>{children}</StaticRouter>;
  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <App Router={Router} />
    </HelmetProvider>,
  );
  const h = helmetContext.helmet;
  // h.script carries the per-route JSON-LD (WebPage, BreadcrumbList, the homepage's
  // SoftwareApplication). Without it the prerendered HTML — the only HTML a crawler
  // reads — loses every structured-data block SEO.tsx emits.
  const head = h ? [h.title.toString(), h.meta.toString(), h.link.toString(), h.script.toString()].join("\n    ") : "";
  return { html, head };
}
