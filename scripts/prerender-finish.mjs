// Finishes the prerendered website for Cloudflare Pages, after
// `nx build showcase -c prerender` (deploy.yml runs both). See docs/seo.md.
//
// 1. Each page a file named as its address: `docs/components/button.html`,
//    not `docs/components/button/index.html`. Cloudflare serves a folder's
//    index.html at `/button/` only, redirecting `/button` there — the
//    address the app, the canonical links and the sitemap use. A file:
//    served at `/button`, no redirect.
// 2. sitemap.xml: every prerendered page (prerendered-routes.json) but the
//    redirects (a `refresh` meta tag), the pages kept out of search engines
//    (`noindex`: "not found", 404.html) and the pages with no heading of
//    their own (a layout with no page at its address).
import {
  existsSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmdirSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

const origin = 'https://semantic-components.com';
const dist = 'dist/apps/showcase';
const browser = join(dist, 'browser');

const routes = Object.keys(
  JSON.parse(readFileSync(join(dist, 'prerendered-routes.json'), 'utf8'))
    .routes,
);

// 1. The pages as files. The home page stays index.html.
let moved = 0;
for (const route of routes) {
  if (route === '/') continue;
  const folder = join(browser, route);
  const index = join(folder, 'index.html');
  if (!existsSync(index)) continue; // Already moved.
  renameSync(index, `${folder}.html`);
  if (readdirSync(folder).length === 0) rmdirSync(folder);
  moved++;
}

const file = (route) =>
  route === '/' ? join(browser, 'index.html') : join(browser, `${route}.html`);

// 2. The sitemap.
const pages = routes.filter((route) => {
  const html = readFileSync(file(route), 'utf8');
  return (
    !/http-equiv="refresh"/i.test(html) &&
    !/<meta name="robots" content="[^"]*noindex/i.test(html) &&
    /<h1[\s>]/.test(html)
  );
});
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((route) => `  <url><loc>${origin}${route}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(browser, 'sitemap.xml'), xml);

console.log(`${moved} pages made files of their own`);
console.log(
  `sitemap.xml: ${pages.length} pages (${routes.length - pages.length} left out)`,
);
