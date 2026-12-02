// Writes the website's sitemap.xml into the prerendered build
// (`nx build showcase -c prerender`, then `node scripts/sitemap.mjs`):
// every prerendered page — those Angular lists in prerendered-routes.json —
// but the redirects (a `refresh` meta tag) and the pages with no heading of
// their own (a layout with no page at its address). See docs/seo.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const origin = 'https://semantic-components.com';
const dist = 'dist/apps/showcase';
const browser = join(dist, 'browser');

const { routes } = JSON.parse(
  readFileSync(join(dist, 'prerendered-routes.json'), 'utf8'),
);

const pages = Object.keys(routes).filter((route) => {
  const html = readFileSync(join(browser, route, 'index.html'), 'utf8');
  return !/http-equiv="refresh"/i.test(html) && /<h1[\s>]/.test(html);
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((route) => `  <url><loc>${origin}${route}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(browser, 'sitemap.xml'), xml);
console.log(
  `sitemap.xml: ${pages.length} pages (${Object.keys(routes).length - pages.length} left out)`,
);
