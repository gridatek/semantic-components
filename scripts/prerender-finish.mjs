// Finishes the prerendered website for Cloudflare Pages, after
// `nx build showcase -c prerender` and prerender-styles.mjs (deploy.yml runs
// them in this order). See docs/seo.md.
//
// 0. The font preloaded in every page.
// 1. Each page a file named as its address: `docs/components/button.html`,
//    not `docs/components/button/index.html`. Cloudflare serves a folder's
//    index.html at `/button/` only, redirecting `/button` there — the
//    address the app, the canonical links and the sitemap use. A file:
//    served at `/button`, no redirect. An address that moved: a page that
//    leads to the new one (`refresh`), as Angular's static output writes —
//    this build keeps a server bundle, and leaves its redirects to a server.
// 2. sitemap.xml: every prerendered page (prerendered-routes.json; not the
//    addresses that moved) but the pages kept out of search engines
//    (`noindex`: "not found", 404.html) and the pages with no heading of
//    their own (a layout with no page at its address).
// 3. llms.txt, and each docs page's Markdown version (prerender-markdown.mjs).
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmdirSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { demoCodes, pageMarkdown } from './prerender-markdown.mjs';

const origin = 'https://semantic-components.com';
const dist = 'dist/apps/showcase';
const browser = join(dist, 'browser');

const routes = Object.keys(
  JSON.parse(readFileSync(join(dist, 'prerendered-routes.json'), 'utf8'))
    .routes,
);

// 0. The font preloaded in every page (Geist's Latin file, its name hashed by
// the build): fetched with the page (Cloudflare's Early Hints too), not once
// the stylesheet is read — the text isn't drawn in a fallback font first.
const font = readdirSync(join(browser, 'media')).find((name) =>
  /^geist-latin-wght-normal-[\w-]+\.woff2$/.test(name),
);
if (!font) throw new Error('Geist’s Latin font not found in media/');
const preload = `<link rel="preload" href="/media/${font}" as="font" type="font/woff2" crossorigin>`;
const htmlFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? htmlFiles(join(dir, entry.name))
      : entry.name.endsWith('.html')
        ? [join(dir, entry.name)]
        : [],
  );
let preloaded = 0;
for (const path of htmlFiles(browser)) {
  const html = readFileSync(path, 'utf8');
  if (html.includes(preload)) continue; // Already done.
  writeFileSync(
    path,
    html.replace(/<meta charset="[^"]*"\s*\/?>/i, `$&${preload}`),
  );
  preloaded++;
}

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

// The addresses that moved.
const { default: manifest } = await import(
  pathToFileURL(resolve(dist, 'server/angular-app-manifest.mjs')).href
);
const redirects = manifest.routes.filter(
  ({ route, redirectTo }) => redirectTo && !route.includes('*'),
);
for (const { route, redirectTo } of redirects) {
  mkdirSync(dirname(file(route)), { recursive: true });
  writeFileSync(
    file(route),
    `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Redirecting</title>
    <meta http-equiv="refresh" content="0; url=${redirectTo}">
  </head>
  <body>
    <pre>Redirecting to <a href="${redirectTo}">${redirectTo}</a></pre>
  </body>
</html>
`,
  );
}

// 2. The sitemap.
const pages = routes.filter((route) => {
  const html = readFileSync(file(route), 'utf8');
  return (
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

// 3. llms.txt (llmstxt.org): the docs for AI tools — what the library is and
// how it's used, then each docs page by its sidebar group: its name (its
// heading), its address, its description (its lead paragraph).
const GROUPS = [
  ['overview', 'Overview'],
  ['packages', 'Packages'],
  ['guides', 'Guides'],
  ['components', 'Components'],
  ['charts', 'Charts'],
  ['utilities', 'Utilities'],
  ['recipes', 'Recipes'],
  ['ai-elements', 'AI Elements'],
];
const decode = (text) =>
  text
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
// Each docs page's Markdown version next to it (`button.md`): what the
// entries link to.
const codes = demoCodes('apps/showcase/src/app/pages');
let markdown = 0;
const entry = (route) => {
  const html = readFileSync(file(route), 'utf8');
  const name = decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? route);
  const description = decode(
    html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '',
  );
  const md = pageMarkdown(html, { url: origin + route, origin, codes });
  if (md) {
    writeFileSync(join(browser, `${route}.md`), md);
    markdown++;
  }
  const link = md ? `${origin}${route}.md` : `${origin}${route}`;
  return { name, line: `- [${name}](${link}): ${description}` };
};
const sections = GROUPS.map(([group, label]) => {
  const entries = pages
    .filter((route) => route.startsWith(`/docs/${group}/`))
    .map(entry)
    .sort((a, b) => a.name.localeCompare(b.name));
  return `## ${label}\n\n${entries.map((e) => e.line).join('\n')}`;
});
const llms = `# Semantic Components

> An accessible, semi-headless UI library for Angular: shadcn/ui's eight styles, or your own, with Tailwind CSS — built on Angular Aria and the Angular CDK.

These are the docs of \`@semantic-components/ui\` (the components; the heavy ones in entry points of their own: \`@semantic-components/ui/editor\`, \`@semantic-components/ui/charts\`…) and \`@semantic-components/styles\` (the looks: \`nova\`, \`vega\`, \`maia\`, \`lyra\`, \`mira\`, \`luma\`, \`sera\`, \`rhea\`).

When writing code with it:

- Set it up once: \`provideSemanticComponents({ preset: { style: nova } })\` in the app's providers, \`nova\` from \`@semantic-components/styles/nova\`; the stylesheet setup is on the Get Started page.
- A part is an attribute directive on your own element, never a custom element: \`<button scButton>\`, \`<div scCard>\`. You write the markup and the text; the part brings behaviour, ARIA and its look.
- Forms use Angular Signal Forms (\`@angular/forms/signals\`): bind a control with \`[formField]\`, and put constraints (\`required\`, \`min\`, \`max\`…) in the \`form()\` schema. Not \`ngModel\`, \`FormControl\` or \`formControlName\`.
- Icons go in your template (e.g. \`<svg siChevronDownIcon></svg>\` from \`@semantic-icons/lucide-icons\`), bare: the part sizes them.
- Components are standalone and signal-based (\`input()\`, \`output()\`, \`model()\`); import each part you use.

${sections.join('\n\n')}
`;
writeFileSync(join(browser, 'llms.txt'), llms);

console.log(`${preloaded} pages preload ${font}`);
console.log(`${moved} pages made files of their own`);
console.log(`${redirects.length} addresses that moved, a page each`);
console.log(
  `sitemap.xml: ${pages.length} pages (${routes.length - pages.length} left out)`,
);
console.log(`Markdown versions: ${markdown} pages`);
console.log(
  `llms.txt: ${pages.filter((route) => GROUPS.some(([group]) => route.startsWith(`/docs/${group}/`))).length} docs pages`,
);
