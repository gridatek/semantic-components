import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * The `prerender` build's routes (it replaces app.routes.server.ts): every
 * page rendered once at build, as its own HTML file — what search engines
 * and link previews read (docs/seo.md). The demo routes (`/demos/…`, the
 * iframes' and the tests' pages, over a thousand) stay in the browser.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'demos/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
