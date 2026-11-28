# SEO: the website

What search engines and link previews see of [semantic-components.com](https://semantic-components.com), and what to do about it. Checked 2026-11-28 on the deployed site.

## Today

1. **Every page is the same empty shell.** The site is deployed as a client-side app (`dist/apps/showcase/browser`, Cloudflare Pages): `/` and `/docs/components/button` both serve `<app-root></app-root>` and nothing else. Google can still index it, but only after running the JavaScript — later and less reliably. Other crawlers, social link previews (X, LinkedIn, Slack) and AI crawlers see an empty page.
2. **The title is "showcase" everywhere** in the HTML (`apps/showcase/src/index.html`). The real titles (`title` on each route in `app-routes.ts`: "Customize - Semantic Components"…) are set only once the app runs.
3. **No description, canonical link or Open Graph / Twitter tags**: a shared link has no preview.
4. **No `robots.txt` or `sitemap.xml`**: both URLs return the app's HTML page (the SPA fallback).

## Prerendering, not a server

Prerendering renders every page **once, at build** (on CI), and saves each as a plain `.html` file (`/docs/components/button/index.html`…), filled with its content. Those are static files: deployed to Cloudflare Pages exactly as today, on its free plan — no server to run or pay for. The JavaScript still loads and takes over (hydration), so the site works the same. Server-side rendering at each visit would need a running Node server; the docs are the same for everyone, so rendering them once at build is enough.

## The plan, by impact

1. **Prerender every page at build** — a real HTML page per route, with its content. The `ssr` build configuration already exists and CI tests it (the `ssr` jobs): prerender its routes (Angular's static output, the component pages' paths from `components.json`) and deploy that output to Cloudflare Pages instead of the empty shell. By far the biggest win.
2. **A title, description and canonical link per page**, with Open Graph and Twitter tags and a preview image: from the route's data (Angular's `Title` and `Meta`), the component pages' descriptions from `components.json`. Rendered into the prerendered HTML by 1.
3. **A `sitemap.xml` generated at build** from the routes and `components.json`, and a `robots.txt` pointing to it (in `apps/showcase/public`). Then submit the sitemap in Google Search Console.
4. **`index.html`'s default title and description**: "Semantic Components" and the library's one-line description, for any page without its own.

Later, once the above is in: structured data (JSON-LD, `SoftwareSourceCode` for the library), and checking Search Console for what Google indexes.

## Checking it

```sh
curl -s https://semantic-components.com/docs/components/button | grep -o '<title>[^<]*\|<h1[^>]*>[^<]*\|<meta name="description"[^>]*>'
curl -s https://semantic-components.com/robots.txt
curl -s https://semantic-components.com/sitemap.xml | head
```

Prerendered, the first shows the page's own title, its heading and its description; the other two are real files, not the app's HTML.
