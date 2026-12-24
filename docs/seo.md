# SEO: the website

What search engines and link previews see of [semantic-components.com](https://semantic-components.com), and what to do about it. Checked 2026-11-28 on the deployed site.

## Today

1. **Every page is the same empty shell.** The site is deployed as a client-side app (`dist/apps/showcase/browser`, Cloudflare Pages): `/` and `/docs/components/button` both serve `<app-root></app-root>` and nothing else. Google can still index it, but only after running the JavaScript — later and less reliably. Other crawlers, social link previews (X, LinkedIn, Slack) and AI crawlers see an empty page.
2. **The title is "showcase" everywhere** in the HTML (`apps/showcase/src/index.html`). The real titles (`title` on each route in `app-routes.ts`: "Customize - Semantic Components"…) are set only once the app runs.
3. **No description, canonical link or Open Graph / Twitter tags**: a shared link has no preview.
4. **No `robots.txt` or `sitemap.xml`**: both URLs return the app's HTML page (the SPA fallback).

## Prerendering, not a server

Prerendering renders every page **once, at build** (on CI), and saves each as a plain `.html` file (`/docs/components/button/index.html`…), filled with its content. Those are static files: deployed to Cloudflare Pages exactly as today, on its free plan — no server to run or pay for. The JavaScript still loads and renders the page again, so the site works the same. Server-side rendering at each visit would need a running Node server; the docs are the same for everyone, so rendering them once at build is enough.

## Done: prerendering (2026-12-02)

- **The `prerender` build configuration** (`npx nx build showcase -c prerender`, `apps/showcase/project.json`): every route prerendered (`outputMode: 'server'`, not `'static'`, for its server bundle: `scripts/prerender-styles.mjs` renders the other styles with it; only `browser/` is deployed) — its routes in `app-routes-server-prerender.ts`, swapped in for `app.routes.server.ts`. `deploy.yml` builds it and deploys `dist/apps/showcase/browser` as before.
- **Each page a file named as its address** (`docs/components/button.html`, not `…/button/index.html`): `scripts/prerender-finish.mjs`, after the build. Pages serves a folder's `index.html` at `/button/` only and redirects `/button` there (308), the address the app, the canonical links and the sitemap use.
- **Scripts addressed from the root** (`deployUrl: "/"` in the configuration): Pages copies the `modulepreload` links into a `Link` header (Early Hints), where `<base href="/">` doesn't apply — `chunk-….js` was fetched as `/customize/chunk-….js`, the HTML page, a console error.
- **The demo routes stay in the browser** (`/demos/…`, the iframes' and the tests' pages, over a thousand): they get the client-rendered shell, `index.csr.html`, through `apps/showcase/public/_redirects` (Cloudflare Pages) — by its pretty address, `/index.csr`: Pages answered `/index.csr.html` with a redirect, the demos with it.
- **Hydration when the page is the visitor's** (2026-12-04): the client entry (`main.ts`) hydrates a prerendered page (`app-root[ng-server-context]`) when the visitor's saved choices leave its classes as they are (since 2026-12-22; before, only with no choice saved but the mode and the theme): the page stays as it is, instead of emptied and drawn again — a blank flash, and Lighthouse's 10 s LCP. Hydration updates attributes and texts, not classes: with the style the page was built in (lyra), a closed sidebar (`data-state`), a demo's choice or a name nothing reads any more, the page is kept — a closed sidebar closes as the app starts. Another style, or the week's first day (a calendar's marks), changes classes: the app draws the page again. Development and the demo pages: nothing prerendered, drawn by the app. Hydrated: `data-hydrated` on `<html>`. The sidebar saves its state only once the user opens or closes it (as shadcn's): a visit alone saves nothing. The `ssr` configuration (`main-ssr.ts`) always hydrates.
- **What still moved on a first visit** (2026-12-04, filmed): the navigation bar ran for the first load (now only after a click); the home page's chart was black (the server lowercases a CSS variable's name, `--color-Dec`: the charts now name them in lowercase, `ɵchartColor`) and its bars vanished to enter again (a series already drawn, hydrated, and in view skips its entrance; out of view it still enters when first seen — the demos' entrance tests run in the client-rendered app only). Left: the chart's bars widen a little once it measures its real width (the server's is a guess).
- **Dark mode on a refresh** (2026-12-04, filmed): the first paint was light, in a fallback font — Angular's critical CSS inlining (Beasties) inlined part of the CSS and loaded the stylesheets with `media="print"`, swapped on load, and the inlined part had no dark colours; the colours then faded to dark, and with the mode saved the page was also emptied and drawn again. Now: the `prerender` configuration turns `inlineCritical` off (the stylesheets block the first paint: drawn once, complete); the mode and the theme no longer stop hydration (they're on `<html>`, set by the head script; hydration redraws the mode's icon); `prerender-finish.mjs` preloads Geist's Latin font in every page.
- **Every page in the eight styles** (2026-12-22): a style is classes, which hydration can't change, so each page is built in each — lyra (the build's own) at its address, the seven others under `_styles/<style>/` (`scripts/prerender-styles.mjs`, after the build: its server bundle renders every page again, as if asked with that `sc-style` cookie; about a minute). `apps/showcase/public/_worker.js`, a Cloudflare Function, answers a page's address with the visitor's style, by their cookie: same address, the page kept, never drawn twice. It runs for pages only (`_routes.json`, written by the same script): scripts, images, the demos and the Markdown versions stay static files, free and unlimited. The free plan allows 100,000 Function calls a day (a call is a page loaded, not a move inside the site); past them, with the project's **Settings → Runtime → Fail open**, every page comes in lyra and the app draws it again in the visitor's style, as it did before. So does a style only `localStorage` has. Search engines have no cookie: they see lyra, and every copy's canonical link is the page's address.
- **Code blocks highlighted in the HTML** (2026-12-22): a page could be finished before Shiki had loaded, its code plain (the Introduction page's was). The highlighting is now a pending task (`PendingTasks`, `code-block-content.ts`), which the server waits for — the server only: in the browser it held back the app's stability. And the code is drawn anew there, not hydrated (`ngSkipHydration`, 2026-12-24): Angular removes what is left of the server's code only once the app is stable, so the code showed twice as long as a request was slow.
- **Addresses that moved**: a page each, that leads to the new one (`<meta http-equiv="refresh">`), written by `prerender-finish.mjs` from the build's routes: with a server bundle, Angular leaves redirects to the server.
- **Unknown paths: a 404** (2026-12-03). A "Page not found" page (`pages/not-found`, the `**` route, and `/404`, the address it's prerendered at): `404.html` at the root, which Cloudflare Pages serves for every address with no file, with a **404 status** — before, the home page's HTML with a 200, a "soft 404" to Google, and the router's error in the console. Its route data `robots: 'noindex'` sets `<meta name="robots" content="noindex">` (PageMeta, removed on the next page); the sitemap leaves it out. A top-level `404.html` turns off Cloudflare's fallback to `index.html`: every page is a file and the demos have their `_redirects` rule, so nothing needed it.
- **The check**: `apps/showcase-e2e/src/pages/prerender.spec.ts`, by hand (CI doesn't run it), against the build served by Cloudflare's own local server — another one doesn't run the worker:

  ```sh
  node scripts/showcase-config.mjs prod
  npx nx build showcase --configuration=prerender
  node scripts/prerender-styles.mjs
  node scripts/prerender-finish.mjs
  npx wrangler pages dev dist/apps/showcase/browser --port 4200   # in another terminal
  PRERENDER=1 PRERENDER_DIST="$PWD/dist/apps/showcase/browser" BASE_URL=http://localhost:4200 npx playwright test -c apps/showcase-e2e/playwright.config.ts --project=pages pages/prerender.spec.ts --workers=3 --retries=0
  ```

## Done: each page's tags (2026-12-02)

- **The router's title strategy** (`PageMetaTitleStrategy`, `apps/showcase/src/app/services/page-meta.ts`): at each navigation, the route's `title`, and with it the canonical link and `og:url` (`https://semantic-components.com` + the path), `og:title`, `twitter:title`, `og:type`, `og:site_name`, the preview image and `twitter:card` (`summary_large_image`) — and the site's description until the page gives its own.
- **The description is the page's lead paragraph**, the `<p>` under its `<h1>`: marked `appPageDescription` (`components/page-description`), its text becomes `description`, `og:description` and `twitter:description`. One text, written once, on the page — a new page marks its lead paragraph. Without one (`/customize`): the site's description.
- **The preview image**: `apps/showcase/public/images/og.png` (1200×630), the same for every page.
- **`index.html`**: "Semantic Components" and the site's description, until the app runs.
- **The checks**: `apps/showcase-e2e/src/pages/page-meta.spec.ts` (the app, moving between pages) and `prerender.spec.ts` (the tags in the prerendered HTML).

## Done: sitemap and robots.txt (2026-12-02)

- **`scripts/prerender-finish.mjs`**, run after the prerender build (`deploy.yml`), writes `sitemap.xml` into `dist/apps/showcase/browser`: every route Angular prerendered (`prerendered-routes.json`), but the redirects (a `refresh` meta tag) and the pages with no `<h1>` (a layout with no page at its address — none now: `/docs/utilities` redirects to its first page). A new page is in it once it's routed.
- **`apps/showcase/public/robots.txt`**: everything allowed, and the sitemap's address.
- **The check**: `prerender.spec.ts` (both are real files; the sitemap lists the pages, not the demos nor the redirects).

## Done: llms.txt (2026-12-03)

- **`/llms.txt`** ([llmstxt.org](https://llmstxt.org), as [Base UI's](https://base-ui.com/llms.txt)): the docs for AI tools (Cursor, Claude, ChatGPT search; not a Google ranking signal). Written by `scripts/prerender-finish.mjs`: what the library is and how it's used (setup, parts as directives, Signal Forms, icons), then each docs page by its sidebar group — its heading, its address, its description (its lead paragraph). Keep its "When writing code with it" list in step with the API.
- **Each docs page's Markdown version** (`/docs/components/button.md`, 2026-12-03), what llms.txt's entries link to: `scripts/prerender-markdown.mjs` converts the page's prerendered HTML (what the router outlet shows): headings, text, lists, tables, code. A demo becomes its title, its description and its whole code, from its container file (the page shows a long one's first lines); an install command, from its `packages` (its tabs fill in in the browser only); buttons, icons, badges and the previous / next links are left out. 178 pages, about 3.4 MB. A part rendered differently may need a rule there.
- **Maybe next**: an `llms-full.txt` (every page's Markdown in one file), as Base UI's.
- **The check**: `prerender.spec.ts`.

## The plan, by impact

1. ~~**Prerender every page at build**~~ — done, above.
2. ~~**A title, description and canonical link per page**~~ — done, below.
3. ~~**A `sitemap.xml` generated at build**~~ — done, below. Left: submit the sitemap in Google Search Console — how: [search-console.md](search-console.md).
4. ~~**`index.html`'s default title and description**~~ — done, below.

Next (2026-12-03), by impact:

1. ~~**A real "not found" page**~~ — done, above.
2. ~~**Titles with the words people search for**~~ — done (2026-12-03): `searchedTitle()` in `services/page-meta.ts` turns a component's, a chart's or an AI element's route title ("Button - Semantic Components") into "Angular Button component - Semantic Components" — the `<title>` and `og:title`; the page's heading stays its name, the other pages keep their route's title.
3. ~~**Structured data (JSON-LD)**~~ — done (2026-12-03): one `<script type="application/ld+json">` in the head (PageMeta, `services/page-meta.ts`), rewritten at each page — on the home page `WebSite` and `SoftwareSourceCode` (the repository, TypeScript, Angular, MIT); on a docs page a `BreadcrumbList`, the docs header's breadcrumb (Docs › Components › Button), handed over by the docs layout. Check a page with Google's [Rich Results Test](https://search.google.com/test/rich-results).
4. **Page weight**: measured with Lighthouse (2026-12-03, mobile: home 47, Button 36, Customize 35; LCP about 10 s, 95% of it the page drawn again). Done: hydration when the visitor has no saved choice (above); `/customize`'s cards drawn in the browser as the app starts, a few rows at a time, in real columns (2026-12-05: its HTML 776 KB → 80 KB; drawn by the server and hydrated, WebKit on CI took minutes — `preview-cards.ts`). Left, the safe trims: no `ng-state` when nothing reads it, code blocks highlighted in the browser, the beacon deferred.
5. **Search Console**, once it has data: **Indexing → Pages** (what Google leaves out) and **Performance** (the searches that bring people). See [search-console.md](search-console.md).

## Checking it

```sh
curl -s https://semantic-components.com/docs/components/button | grep -o '<title>[^<]*\|<h1[^>]*>[^<]*\|<meta name="description"[^>]*>'
curl -s https://semantic-components.com/robots.txt
curl -s https://semantic-components.com/sitemap.xml | head
```

Prerendered, the first shows the page's own title, its heading and its description; the other two are real files, not the app's HTML.
